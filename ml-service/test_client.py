from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

print("🧪 Testing routes with TestClient:")

def test_route(method, path):
    try:
        if method == "GET":
            response = client.get(path)
        else:
            response = client.post(path)
        print(f"   {method} {path} -> {response.status_code} {response.json() if response.status_code != 404 else '404'}")
    except Exception as e:
        print(f"   {method} {path} -> Error: {e}")

test_route("GET", "/health")
test_route("GET", "/test-feedback")
test_route("POST", "/feedback")
test_route("POST", "/predict")
