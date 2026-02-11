import urllib.request
import json
import base64

# Simple Base64 Mock Auth for localhost (assuming auth is bypassed or hardcoded id works)
# Actually, the API uses x-user-id header in development mode for simplicity often, or we need a real token.
# Let's assume we can hit the endpoints or we check the logic.

def test_chatbot():
    base_url = "http://localhost:5000/api"
    # Mocking a user ID - this depends on the auth middleware implementation
    # In index.js, it says `app.use('/api/chat', chatRoutes);`
    # Let's try to hit /api/chat with a mock question.
    
    questions = [
        "How much did I spend on food?",
        "Can I afford 500?",
        "Which category should I reduce?",
        "What are my recurring expenses?",
        "How much do I spend at night?"
    ]
    
    for q in questions:
        print(f"--- Question: {q} ---")
        try:
            req = urllib.request.Request(
                f"{base_url}/chat",
                data=json.dumps({"question": q}).encode(),
                headers={'Content-Type': 'application/json', 'x-user-id': '65c8f1234567890abcdef123'} # Mock ID
            )
            with urllib.request.urlopen(req) as res:
                data = json.load(res)
                print(f"Intent: {data.get('intent')}")
                print(f"Response: {data.get('response')}\n")
        except Exception as e:
            print(f"Error: {e}\n")

if __name__ == "__main__":
    test_chatbot()
