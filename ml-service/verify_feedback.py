import urllib.request
import urllib.parse
import json
import time

BASE_URL = "http://localhost:8000"

def call_api(path, data=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    
    if data:
        req_data = json.dumps(data).encode("utf-8")
        req = urllib.request.Request(url, data=req_data, headers=headers, method="POST")
    else:
        req = urllib.request.Request(url, method="POST")
    
    try:
        with urllib.request.urlopen(req) as response:
            return response.getcode(), json.loads(response.read().decode("utf-8"))
    except Exception as e:
        print(f"   ❌ API Call Error: {e}")
        return 500, None

def test_feedback_loop():
    print("🧪 Testing ML Feedback Loop...")
    
    # 1. Prediction before feedback
    print("\n1️⃣ Checking prediction for 'Global Corp'...")
    status, result = call_api("/predict", {"merchant": "Global Corp", "description": "Membership"})
    if result:
        print(f"   Result: {result['category']} (Confidence: {result['confidence']}%)")
    
    # 2. Send feedback
    print("\n2️⃣ Sending feedback: Global Corp -> Shopping...")
    status, result = call_api("/feedback", {
        "merchant": "Global Corp",
        "description": "Membership",
        "category": "Shopping"
    })
    print(f"   Feedback status: {status} - {result}")
    
    if status != 200:
        return

    # 3. Trigger retrain
    print("\n3️⃣ Triggering retraining...")
    status, result = call_api("/retrain")
    print(f"   Retrain status: {status} - {result}")
    
    # Wait for retraining to complete (it's in background, but should be fast for small data)
    print("   Waiting for retraining...")
    time.sleep(5)
    
    # 4. Prediction after feedback
    print("\n4️⃣ Checking prediction for 'Global Corp' again...")
    status, result = call_api("/predict", {"merchant": "Global Corp", "description": "Membership"})
    if result:
        print(f"   New Result: {result['category']} (Confidence: {result['confidence']}%)")

if __name__ == "__main__":
    test_feedback_loop()
