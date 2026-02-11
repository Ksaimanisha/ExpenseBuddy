const fetch = require('node-fetch');
const fs = require('fs');

async function testOCR() {
    const ML_SERVICE_URL = 'http://localhost:8000';

    // Create a simple test image
    const testImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    try {
        console.log(`Testing ML service at ${ML_SERVICE_URL}/ocr-base64`);

        const response = await fetch(`${ML_SERVICE_URL}/ocr-base64`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image_base64: testImageBase64 }),
        });

        console.log(`Response status: ${response.status}`);

        if (!response.ok) {
            const errorText = await response.text();
            console.log(`Error: ${errorText}`);
        } else {
            const data = await response.json();
            console.log('Success!', JSON.stringify(data, null, 2));
        }
    } catch (error) {
        console.error('Failed:', error.message);
    }
}

testOCR();
