"""
SmartExpense ML Microservice
FastAPI server providing:
1. OCR receipt scanning (Tesseract)
2. ML-based expense category prediction (Naive Bayes)
"""

import os
import re
import io
import json
import logging
from datetime import datetime
from typing import Optional, List

from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from PIL import Image, ImageOps
import joblib
import numpy as np

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ml-service")

app = FastAPI(
    title="SmartExpense ML Service",
    description="OCR receipt scanning and ML category prediction",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== Global model state =====
category_model = None
vectorizer = None
MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "category_model.joblib")
VECTORIZER_PATH = os.path.join(os.path.dirname(__file__), "models", "vectorizer.joblib")
FEEDBACK_FILE = os.path.join(os.path.dirname(__file__), "models", "user_feedback.json")

# Try to load Tesseract (graceful fallback if not installed)
TESSERACT_AVAILABLE = False
try:
    import pytesseract
    # Check if tesseract binary exists
    pytesseract.get_tesseract_version()
    TESSERACT_AVAILABLE = True
    logger.info("✅ Tesseract OCR is available")
except Exception:
    logger.warning("⚠️ Tesseract OCR not found — using mock OCR mode")


# ===== Pydantic models =====
class PredictionRequest(BaseModel):
    merchant: str = ""
    description: str = ""
    amount: Optional[float] = None


class PredictionResponse(BaseModel):
    category: str
    confidence: float
    all_predictions: list

class FeedbackRequest(BaseModel):
    merchant: str
    description: str
    category: str
    amount: Optional[float] = None


class OCRResponse(BaseModel):
    raw_text: str
    extracted: dict
    processing_time_ms: int


class HealthResponse(BaseModel):
    status: str
    tesseract_available: bool
    model_loaded: bool
    timestamp: str


# ===== Startup: Load ML model =====
@app.on_event("startup")
async def load_model():
    global category_model, vectorizer
    try:
        if os.path.exists(MODEL_PATH) and os.path.exists(VECTORIZER_PATH):
            category_model = joblib.load(MODEL_PATH)
            vectorizer = joblib.load(VECTORIZER_PATH)
            logger.info("✅ Category prediction model loaded")
        else:
            logger.warning("⚠️ No trained model found — run train_model.py first")
    except Exception as e:
        logger.error(f"❌ Failed to load model: {e}")


# ===== Health check =====
@app.get("/health", response_model=HealthResponse)
async def health_check():
    return HealthResponse(
        status="ok",
        tesseract_available=TESSERACT_AVAILABLE,
        model_loaded=category_model is not None,
        timestamp=datetime.utcnow().isoformat(),
    )


# ===== OCR Endpoint =====
@app.post("/ocr", response_model=OCRResponse)
async def scan_receipt(file: UploadFile = File(...)):
    """Extract text from receipt image using Tesseract OCR"""

    start_time = datetime.now()

    # Validate file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image (JPG, PNG)")

    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))

        # Preprocess for better OCR
        image = _preprocess_image(image)

        if TESSERACT_AVAILABLE:
            # Detect orientation and rotate if needed
            try:
                osd = pytesseract.image_to_osd(image)
                angle = int(re.search(r'(?<=Rotate: )\d+', osd).group(0))
                if angle != 0:
                    image = image.rotate(-angle, expand=True)
                    logger.info(f"🔄 Rotated image by {angle} degrees")
            except Exception as e:
                logger.warning(f"OSD failed: {e}")

            # Pass 1: Auto Segmentation (PSM 3)
            logger.info("📄 OCR Pass 1 (PSM 3)...")
            custom_config = r'--oem 3 --psm 3'
            raw_text = pytesseract.image_to_string(image, lang="eng", config=custom_config)
            extracted = _extract_receipt_data(raw_text)

            # Pass 2: Retry with Sparse Text (PSM 11) if amount is missing
            if not extracted.get("amount"):
                logger.info("🔄 OCR Pass 2 (PSM 11) - Retrying due to missing amount...")
                retry_config = r'--oem 3 --psm 11'
                retry_text = pytesseract.image_to_string(image, lang="eng", config=retry_config)
                retry_data = _extract_receipt_data(retry_text)
                
                # Update extraction if we found something this time
                if retry_data.get("amount"):
                    logger.info("✅ Multi-pass OCR found amount on second try!")
                    extracted = retry_data
                    raw_text += "\n--- RETRY OUTPUT ---\n" + retry_text
        else:
            # Mock OCR for demo/development
            raw_text = _mock_ocr_text()
            extracted = _extract_receipt_data(raw_text)

        processing_time = int((datetime.now() - start_time).total_seconds() * 1000)

        return OCRResponse(
            raw_text=raw_text,
            extracted=extracted,
            processing_time_ms=processing_time,
        )

    except Exception as e:
        logger.error(f"OCR failed: {e}")
        raise HTTPException(status_code=500, detail=f"OCR processing failed: {str(e)}")


# ===== OCR Base64 Endpoint (for Node.js compatibility) =====
class OCRBase64Request(BaseModel):
    image_base64: str
    
@app.post("/ocr-base64", response_model=OCRResponse)
async def scan_receipt_base64(request: OCRBase64Request):
    """Extract text from base64-encoded receipt image using Tesseract OCR"""
    
    start_time = datetime.now()
    
    try:
        import base64
        
        # Decode base64 image
        image_data = base64.b64decode(request.image_base64)
        image = Image.open(io.BytesIO(image_data))
        
        # Preprocess for better OCR
        image = _preprocess_image(image)
        
        if TESSERACT_AVAILABLE:
            # Pass 1: Auto Segmentation (PSM 3)
            logger.info("📄 OCR Base64 Pass 1 (PSM 3)...")
            custom_config = r'--oem 3 --psm 3'
            raw_text = pytesseract.image_to_string(image, lang="eng", config=custom_config)
            extracted = _extract_receipt_data(raw_text)

            # Pass 2: Retry with Sparse Text (PSM 11) if amount is missing
            if not extracted.get("amount"):
                logger.info("🔄 OCR Base64 Pass 2 (PSM 11) - Retrying due to missing amount...")
                retry_config = r'--oem 3 --psm 11'
                retry_text = pytesseract.image_to_string(image, lang="eng", config=retry_config)
                retry_data = _extract_receipt_data(retry_text)
                
                if retry_data.get("amount"):
                    logger.info("✅ Multi-pass OCR (Base64) found amount on second try!")
                    extracted = retry_data
                    raw_text += "\n--- RETRY OUTPUT ---\n" + retry_text
        else:
            # Mock OCR for demo/development
            raw_text = _mock_ocr_text()
            extracted = _extract_receipt_data(raw_text)
        
        processing_time = int((datetime.now() - start_time).total_seconds() * 1000)
        
        return OCRResponse(
            raw_text=raw_text,
            extracted=extracted,
            processing_time_ms=processing_time,
        )
    
    except Exception as e:
        logger.error(f"Base64 OCR failed: {e}")
        raise HTTPException(status_code=500, detail=f"OCR processing failed: {str(e)}")


# ===== Category Prediction Endpoint =====
@app.post("/predict", response_model=PredictionResponse)
@app.post("/predict-category", response_model=PredictionResponse)
async def predict_category(request: PredictionRequest):
    """Predict expense category from merchant name and description"""

    text = f"{request.merchant} {request.description}".strip()
    if not text:
        raise HTTPException(status_code=400, detail="Merchant or description required")

    if category_model is None or vectorizer is None:
        # Fallback: rule-based prediction
        return _rule_based_prediction(text, request.amount)

    try:
        # ML prediction
        text_vectorized = vectorizer.transform([text.lower()])
        probabilities = category_model.predict_proba(text_vectorized)[0]
        classes = category_model.classes_

        # Get top predictions sorted by confidence
        predictions = sorted(
            zip(classes, probabilities),
            key=lambda x: x[1],
            reverse=True,
        )

        top_category = predictions[0][0]
        top_confidence = round(float(predictions[0][1]) * 100, 1)

        all_preds = [
            {"category": cat, "confidence": round(float(conf) * 100, 1)}
            for cat, conf in predictions[:5]
        ]

        return PredictionResponse(
            category=top_category,
            confidence=top_confidence,
            all_predictions=all_preds,
        )

    except Exception as e:
        logger.error(f"Prediction failed: {e}")
        return _rule_based_prediction(text, request.amount)


@app.post("/feedback")
async def collect_feedback(request: FeedbackRequest):
    """Save user-corrected category for future retraining"""
    try:
        feedback_data = []
        if os.path.exists(FEEDBACK_FILE):
            with open(FEEDBACK_FILE, "r") as f:
                feedback_data = json.load(f)
        
        feedback_entry = {
            "merchant": request.merchant,
            "description": request.description,
            "category": request.category,
            "amount": request.amount,
            "timestamp": datetime.utcnow().isoformat()
        }
        feedback_data.append(feedback_entry)
        
        os.makedirs(os.path.dirname(FEEDBACK_FILE), exist_ok=True)
        with open(FEEDBACK_FILE, "w") as f:
            json.dump(feedback_data, f, indent=2)
            
        logger.info(f"💾 Feedback saved for merchant: {request.merchant}")
        return {"status": "success", "message": "Feedback saved"}
    except Exception as e:
        logger.error(f"❌ Failed to save feedback: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/retrain")
async def trigger_retrain(background_tasks: BackgroundTasks):
    """Trigger ML model retraining and reload models after completion"""
    async def retrain_and_reload():
        try:
            from train_model import train_model
            train_model()
            # Reload global models
            global category_model, vectorizer
            if os.path.exists(MODEL_PATH) and os.path.exists(VECTORIZER_PATH):
                category_model = joblib.load(MODEL_PATH)
                vectorizer = joblib.load(VECTORIZER_PATH)
                logger.info("✅ Models reloaded after retraining")
        except Exception as e:
            logger.error(f"❌ Retraining/Reloading failed: {e}")

    background_tasks.add_task(retrain_and_reload)
    return {"status": "success", "message": "Retraining started in background"}


# ===== Batch prediction =====
@app.post("/predict/batch")
async def predict_batch(items: list[PredictionRequest]):
    """Predict categories for multiple expenses"""
    results = []
    for item in items:
        text = f"{item.merchant} {item.description}".strip()
        if not text:
            results.append({"category": "Other", "confidence": 0})
            continue

        if category_model and vectorizer:
            text_vectorized = vectorizer.transform([text.lower()])
            probabilities = category_model.predict_proba(text_vectorized)[0]
            classes = category_model.classes_
            idx = np.argmax(probabilities)
            results.append({
                "category": classes[idx],
                "confidence": round(float(probabilities[idx]) * 100, 1),
            })
        else:
            pred = _rule_based_prediction(text, item.amount)
            results.append({"category": pred.category, "confidence": pred.confidence})

    return results


# ===== Training Endpoint =====
@app.post("/train-model")
async def trigger_training(background_tasks: BackgroundTasks):
    """Retrain the ML model in the background"""
    from train_model import train_model

    try:
        # Run training in background as it might take a few seconds
        background_tasks.add_task(train_model)
        return {"status": "Training started in background", "timestamp": datetime.utcnow().isoformat()}
    except Exception as e:
        logger.error(f"Training failed to start: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ===== Merchant Blacklist =====
MERCHANT_BLACKLIST = [
    "WELCOME", "TAX INVOICE", "CASH MEMO", "RETAIL INVOICE", "GST", "PHONE", 
    "ADDRESS", "BILL TO", "SHIP TO", "ORDER ID", "DATE", "TIME", "INVOICE", 
    "RECEIPT", "DUPLICATE", "OFFLINE", "ONLINE", "CUSTOMER", "TENANT",
    "MERCHANT", "STORE", "OUTLET", "STATION", "PUMP", "RESTURANT", "CASHIER",
    "VISIT", "STREET", "ROAD", "CITY", "STATE", "ZIP", "CODE", "TEL", "MOB",
    "TOTAL", "AMOUNT", "SUBTOTAL", "GRAND", "CHANGE", "CASH", "CARD"
]

# ===== Helper: Preprocess Image =====
def _preprocess_image(image: Image.Image) -> Image.Image:
    """Prepare image for OCR"""
    # Fix orientation from EXIF if present
    try:
        image = ImageOps.exif_transpose(image)
    except:
        pass
        
    # Upscale if image is too small (helps with small font accuracy)
    width, height = image.size
    if width < 1500 or height < 1500:
        scale_factor = 2 if width < 1000 else 1.5
        new_size = (int(width * scale_factor), int(height * scale_factor))
        image = image.resize(new_size, Image.Resampling.LANCZOS)
        logger.info(f"📈 Upscaled image to {new_size}")

    # Convert to grayscale
    image = image.convert("L")
    # Increase contrast
    image = ImageOps.autocontrast(image)
    return image


# ===== Helper: Extract receipt data =====
def _extract_receipt_data(raw_text: str) -> dict:
    """Parse raw OCR text to extract amount, merchant, date"""
    extracted = {
        "amount": None,
        "merchant": None,
        "date": None,
        "items": [],
    }

    logger.info(f"📝 Raw OCR text:\n{raw_text[:800]}")

    # ===== Preprocess: Fix ₹ → 2 OCR confusion =====
    # Tesseract often reads ₹ as "2". Common patterns:
    # "2400" should be "₹400", "21864.4" should be "₹1864.4"
    # We fix this in context: when "2" appears before a number on amount-like lines
    processed_text = raw_text
    
    # Replace patterns like "2XXX" that appear after Total/Sub Total/Amount keywords
    # or at the end of item lines where ₹ is expected
    processed_text = re.sub(
        r'(Total\s{0,10}[:\s]{0,5})2(\d{2,}\.?\d*)',
        r'\1₹\2', processed_text, flags=re.IGNORECASE
    )
    processed_text = re.sub(
        r'(Sub\s*Total\s{0,10}[:\s]{0,5})2(\d{2,}\.?\d*)',
        r'\1₹\2', processed_text, flags=re.IGNORECASE
    )
    
    lines = processed_text.strip().split("\n")
    lines = [l.strip() for l in lines if l.strip()]
    
    # Also keep original lines for fallback
    orig_lines = raw_text.strip().split("\n")
    orig_lines = [l.strip() for l in orig_lines if l.strip()]

    # Extract merchant (usually first non-empty meaningful line)
    for line in orig_lines:
        clean = re.sub(r'[-=_*#]+', '', line).strip()
        # Skip small lines or lines that look like numbers/junk
        if len(clean) < 3 or re.match(r'^[\d\s.,:;+/()-]+$', clean):
            continue
            
        # Check against blacklist (full word match)
        is_blacklisted = False
        upper_clean = clean.upper()
        for keyword in MERCHANT_BLACKLIST:
            # Match keyword as standalone word: \bSTORE\b
            if re.search(rf'\b{re.escape(keyword)}\b', upper_clean):
                # If the line IS just the keyword or very close, skip it
                if len(upper_clean) < len(keyword) + 5:
                    is_blacklisted = True
                    break
                    
        if is_blacklisted:
            continue
            
        # Skip if line contains common address indicators
        if any(x in clean.upper() for x in ["STREET", "ROAD", "BLVD", "LANE", "FLOOR", "PLOT", "OPP", "NEAR", "DIST"]):
            continue

        extracted["merchant"] = clean
        break

    # ===== Extract Total Amount =====
    total_amount = None
    
    def clean_amount_str(s):
        """Clean noisy numeric strings like '2 450 . 00' to '2450.00'"""
        # Remove all spaces and currency symbols
        c = re.sub(r'[₹Rs\.INR\s,]+', '', s, flags=re.IGNORECASE)
        # Handle cases where decimal point has spaces around it: '2450 . 00'
        if '.' in s:
            parts = s.split('.')
            if len(parts) == 2:
                p1 = re.sub(r'[\D\s]+', '', parts[0])
                p2 = re.sub(r'[\D\s]+', '', parts[1])
                return f"{p1}.{p2}"
        return c

    # Strategy 1: Look for "Total" lines from bottom of receipt
    # We use list(enumerate) to get indices while reversing
    enumerated_lines = list(enumerate(orig_lines))
    for i, line in reversed(enumerated_lines):
        line_lower = line.lower().strip()
        
        # Priority Keywords
        priority_keywords = ["grand total", "total amount", "amount payable", "total due", "net amount", "total inr"]
        is_priority = any(k in line_lower for k in priority_keywords)
        
        # Skip "Sub Total" — we want the final Total
        if "sub" in line_lower and "total" in line_lower:
            # Still extract it as fallback only if we have nothing else
            if total_amount is None:
                match = re.search(r'(\d[\d\s,]*\.?\d*)\s*$', line)
                if match:
                    try:
                        raw_val_str = clean_amount_str(match.group(1))
                        val = float(raw_val_str)
                        if val > 0:
                            total_amount = val
                    except ValueError: pass
            continue
            
        if "total" in line_lower or is_priority:
            # Extract numbers, handling thousand separators and spaces
            # Broadening regex to capture numbers even with lot of spaces
            # Pattern: Digit followed by digits/spaces/dots/commas, ending in a digit
            numbers = re.findall(r'(\d[\d\s,.]*\d)', line)
            
            # If no numbers found on this line, check the next line
            if not numbers and i + 1 < len(orig_lines):
                next_line = orig_lines[i+1]
                numbers = re.findall(r'(\d[\d\s,.]*\d)', next_line)
                if numbers:
                    logger.info(f"🔗 Found amount on next line: {next_line}")

            if numbers:
                try:
                    raw_val_str = clean_amount_str(numbers[-1])
                    raw_val = float(raw_val_str)
                    
                    # Fix ₹→2 confusion (only if followed by 4+ digits before dot, common in India misreads)
                    # e.g. 21846 -> 1846 (5 digits total)
                    # But 2450 -> 2450 (4 digits total, stays as is)
                    if not is_priority and raw_val_str.startswith("2"):
                        if "." in raw_val_str:
                            digits_before_dot = len(raw_val_str.split(".")[0])
                        else:
                            digits_before_dot = len(raw_val_str)
                            
                        # Only strip '2' if the part before decimal has 5 or more digits
                        # This covers 21000+ cases while leaving 200-2000 alone
                        if digits_before_dot >= 5:
                            without_2_str = raw_val_str[1:]
                            has_rupee_symbol = bool(re.search(r'[₹]', line)) or bool(re.search(r'Rs\.?', line, re.IGNORECASE))
                            total_amount = raw_val if has_rupee_symbol else float(without_2_str)
                        else:
                            total_amount = raw_val
                    else:
                        total_amount = raw_val
                except ValueError: pass
            
            # If we found a priority total and valid amount, break
            if is_priority and total_amount is not None:
                break
    
    # Strategy 2: Fallback - find all amounts with symbols and take the largest
    if total_amount is None:
        all_amounts = []
        # Pattern for ₹2,450.00 or ₹ 2450.00
        for pattern in [r'[₹Rs\.INR]+\s*([\d,]+\.?\d+)']:
            matches = re.findall(pattern, raw_text, re.IGNORECASE)
            for m in matches:
                try:
                    val = float(m.replace(",", ""))
                    if val > 0:
                        all_amounts.append(val)
                except ValueError: pass
        
        if all_amounts:
            total_amount = max(all_amounts)
    
    extracted["amount"] = total_amount
    logger.info(f"💰 Extracted amount: {total_amount}")

    # ===== Extract date =====
    date_patterns = [
        r'[Dd]ate\s*[:\s]*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
        r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
        r'(\d{4}[/-]\d{1,2}[/-]\d{1,2})', # YYYY-MM-DD
        r'(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})',
        r'((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{2,4})',
    ]
    for pattern in date_patterns:
        match = re.search(pattern, raw_text, re.IGNORECASE)
        if match:
            extracted["date"] = match.group(1)
            break

    # ===== Extract line items =====
    for line in orig_lines:
        item_match = re.match(r'^([A-Za-z][\w\s]+?)\s+\d+\s+.*?([\d,]+\.?\d+)\s*$', line)
        if item_match:
            try:
                name = item_match.group(1).strip()
                amount = float(item_match.group(2).replace(",", ""))
                if len(name) > 2 and amount > 0:
                    extracted["items"].append({"name": name, "amount": amount})
            except ValueError:
                pass

    logger.info(f"📋 Extracted: merchant={extracted['merchant']}, amount={extracted['amount']}, date={extracted['date']}, items={len(extracted['items'])}")
    
    return extracted


# ===== Helper: Mock OCR =====
def _mock_ocr_text() -> str:
    """Return mock OCR text for demo mode"""
    return """CAFE MOCHA HOUSE
123 Main Street, Bangalore
Date: 10/02/2026

Cappuccino           ₹180
Sandwich             ₹250
Cookie               ₹120

Subtotal             ₹550
GST (5%)             ₹27.50
Total                ₹577.50

Payment: UPI
Thank you for visiting!"""


# ===== Helper: Rule-based prediction =====
def _rule_based_prediction(text: str, amount: Optional[float] = None) -> PredictionResponse:
    """Fallback category prediction using keyword matching"""
    text_lower = text.lower()

    rules = {
        "Food": [
            "restaurant", "cafe", "food", "pizza", "burger", "chicken", "biryani",
            "zomato", "swiggy", "dominos", "mcdonald", "kfc", "starbucks", "dunkin",
            "bakery", "tea", "coffee", "snack", "lunch", "dinner", "breakfast",
            "mess", "canteen", "dhaba", "mocha", "sandwich", "idli", "dosa",
        ],
        "Travel": [
            "flight", "airline", "hotel", "booking", "makemytrip", "goibibo",
            "airbnb", "oyo", "train", "irctc", "bus", "redbus", "airport",
        ],
        "Transport": [
            "uber", "ola", "rapido", "auto", "cab", "taxi", "metro", "fuel",
            "petrol", "diesel", "parking", "toll",
        ],
        "Shopping": [
            "amazon", "flipkart", "myntra", "ajio", "mall", "store", "shop",
            "clothing", "shoe", "fashion", "electronics", "gadget", "mobile",
        ],
        "Entertainment": [
            "movie", "netflix", "spotify", "hotstar", "prime", "cinema", "pvr",
            "inox", "game", "concert", "music", "subscription",
        ],
        "Bills": [
            "electric", "water", "gas", "internet", "wifi", "broadband", "rent",
            "phone", "recharge", "jio", "airtel", "vodafone", "maintenance",
        ],
        "Education": [
            "book", "course", "udemy", "coursera", "college", "school", "tuition",
            "fees", "library", "stationery", "pen", "notebook",
        ],
        "Health": [
            "hospital", "doctor", "medicine", "pharmacy", "medical", "apollo",
            "1mg", "netmeds", "gym", "fitness", "yoga", "clinic",
        ],
        "Groceries": [
            "grocery", "supermarket", "bigbasket", "blinkit", "zepto", "dmart",
            "vegetables", "fruits", "milk", "bread", "rice", "dal",
        ],
    }

    best_match = "Other"
    best_score = 0

    for category, keywords in rules.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > best_score:
            best_score = score
            best_match = category

    confidence = min(85.0, 40.0 + best_score * 15.0) if best_score > 0 else 20.0

    all_preds = [{"category": best_match, "confidence": confidence}]
    if best_match != "Other":
        all_preds.append({"category": "Other", "confidence": round(100 - confidence, 1)})

    return PredictionResponse(
        category=best_match,
        confidence=confidence,
        all_predictions=all_preds,
    )


# ===== Run server =====
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
