import requests

# Test OCR endpoint
url = "http://localhost:8000/ocr"
files = {'file': open('test_receipt.jpg', 'rb')}

try:
    response = requests.post(url, files=files)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
