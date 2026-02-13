const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const multer = require('multer');
const Receipt = require('../models/Receipt');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// Multer config for image uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPG, JPEG, PNG files are allowed'), false);
        }
    },
});

// Mock OCR fallback (when ML service is unavailable)
function mockOCRProcess(filename) {
    const merchants = ['Zomato', 'Swiggy', 'Amazon', 'Flipkart', 'BigBasket', 'DMart', 'Uber', 'Ola', 'Paytm'];
    const merchant = merchants[Math.floor(Math.random() * merchants.length)];
    const amount = Math.floor(Math.random() * 2000) + 50;
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 7));

    return {
        raw_text: `Receipt from ${merchant}\nDate: ${date.toLocaleDateString()}\nTotal: ₹${amount}\nThank you for shopping!`,
        extracted_data: { amount, merchant, date },
        status: 'processed',
    };
}

// Call Python ML service for OCR (using base64 encoding)
async function callMLServiceOCR(fileBuffer, filename, mimetype) {
    try {
        console.log(`🔍 Calling ML service OCR: ${ML_SERVICE_URL}/ocr-base64`);
        console.log(`   File: ${filename}, Type: ${mimetype}, Size: ${fileBuffer.length} bytes`);

        // Convert buffer to base64
        const base64Image = fileBuffer.toString('base64');

        const response = await fetch(`${ML_SERVICE_URL}/ocr-base64`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image_base64: base64Image }),
        });

        console.log(`   Response status: ${response.status}`);

        if (!response.ok) {
            const errorText = await response.text();
            console.log(`   Error response: ${errorText}`);
            throw new Error(`ML service returned ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        console.log(`✅ ML OCR successful - Merchant: ${data.extracted.merchant}, Amount: ${data.extracted.amount}`);

        return {
            raw_text: data.raw_text,
            extracted_data: {
                amount: data.extracted.amount,
                merchant: data.extracted.merchant,
                date: data.extracted.date ? new Date(data.extracted.date) : new Date(),
                items: data.extracted.items || [],
            },
            status: 'processed',
            processing_time_ms: data.processing_time_ms,
        };
    } catch (error) {
        console.error('❌ ML service OCR failed:', error.message);
        console.error('   Full error:', error);
        return null;
    }
}

// Call Python ML service for category prediction
async function callMLServicePredict(merchant, description) {
    try {
        const response = await fetch(`${ML_SERVICE_URL}/predict-category`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ merchant, description }),
        });

        if (!response.ok) throw new Error(`ML service returned ${response.status}`);
        return await response.json();
    } catch (error) {
        console.log('⚠️ ML prediction unavailable:', error.message);
        return null;
    }
}

const fs = require('fs');
const path = require('path');

// Upload receipt and process OCR
router.post('/upload', auth, upload.single('receipt'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        console.log('📤 Receipt upload received:', req.file.originalname, req.file.size, 'bytes');

        // 1. Save file to uploads folder
        const filename = `${Date.now()}_${req.file.originalname.replace(/\s+/g, '_')}`;
        const uploadPath = path.join(__dirname, '../../uploads', filename);

        try {
            fs.writeFileSync(uploadPath, req.file.buffer);
            console.log('💾 File saved to disk:', uploadPath);
        } catch (fsError) {
            console.error('⚠️ Failed to save file to disk:', fsError.message);
        }

        // 2. Try ML service, fallback to mock
        let ocrResult = await callMLServiceOCR(req.file.buffer, req.file.originalname, req.file.mimetype);
        if (!ocrResult) {
            console.log('⚠️ ML service unavailable, using mock OCR');
            ocrResult = mockOCRProcess(req.file.originalname);
        }

        console.log('📝 OCR Result:', JSON.stringify(ocrResult.extracted_data));

        // 3. Get ML category prediction for the extracted merchant
        let predicted_category = null;
        let ml_confidence = null;
        if (ocrResult.extracted_data.merchant) {
            const prediction = await callMLServicePredict(
                ocrResult.extracted_data.merchant,
                ocrResult.raw_text.substring(0, 200)
            );
            if (prediction) {
                predicted_category = prediction.category;
                ml_confidence = prediction.confidence;
            }
        }

        // 4. Try to save receipt to DB (but don't fail if DB is down)
        let savedReceipt = null;
        try {
            // Ensure date is valid before saving to DB
            const extractedData = { ...ocrResult.extracted_data };
            if (extractedData.date) {
                const parsedDate = new Date(extractedData.date);
                if (isNaN(parsedDate.getTime())) {
                    extractedData.date = null;
                }
            }

            const receipt = new Receipt({
                user_id: req.userId,
                image_url: `uploads/${filename}`,
                raw_text: ocrResult.raw_text,
                extracted_data: extractedData,
                status: ocrResult.status,
            });
            savedReceipt = await receipt.save();
            console.log('✅ Receipt metadata saved to DB:', savedReceipt._id);
        } catch (dbError) {
            console.error('⚠️ Failed to save receipt to DB:', dbError.message);
            // Continue without saving - still return extracted data
        }

        res.status(201).json({
            receipt: savedReceipt || { _id: null },
            extracted: ocrResult.extracted_data,
            raw_text: ocrResult.raw_text,
            predicted_category,
            ml_confidence,
        });
    } catch (error) {
        console.error('❌ Receipt upload failed:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Predict category for an expense (uses ML service)
router.post('/predict-category', auth, async (req, res) => {
    try {
        const { merchant, description, amount } = req.body;
        if (!merchant && !description) {
            return res.status(400).json({ error: 'Merchant or description required' });
        }

        const prediction = await callMLServicePredict(merchant || '', description || '');
        if (prediction) {
            res.json(prediction);
        } else {
            // Basic fallback
            res.json({ category: 'Other', confidence: 0, all_predictions: [] });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get receipt by ID
router.get('/:id', auth, async (req, res) => {
    try {
        const receipt = await Receipt.findOne({ _id: req.params.id, user_id: req.userId });
        if (!receipt) return res.status(404).json({ error: 'Receipt not found' });
        res.json(receipt);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all receipts for user
router.get('/', auth, async (req, res) => {
    try {
        const receipts = await Receipt.find({ user_id: req.userId }).sort({ created_at: -1 });
        res.json(receipts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
