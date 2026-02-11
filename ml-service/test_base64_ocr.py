import requests
import base64
import json

# Read a test image and encode to base64
try:
    with open('test_receipt.jpg', 'rb') as f:
        image_data = f.read()
        base64_image = base64.b64encode(image_data).decode('utf-8')
    
    # Test the ML service
    url = "http://localhost:8000/ocr-base64"
    payload = {"image_base64": base64_image}
    
    response = requests.post(url, json=payload)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
except FileNotFoundError:
    print("test_receipt.jpg not found - creating a simple test image")
    from PIL import Image
    img = Image.new('RGB', (100, 100), color='white')
    img.save('test_receipt.jpg')
    print("Created test image, run script again")
except Exception as e:
    print(f"Error: {e}")
