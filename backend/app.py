# app.py
import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Load .env first (if present)
load_dotenv()

# Prefer environment variable; do NOT keep API key hard-coded in source
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

if not OPENAI_API_KEY:
    # If you run without setting the env var, we log the warning and continue.
    # The app will return 500 for OpenAI calls until the key is provided.
    print("WARNING: OPENAI_API_KEY is not set. Set it in your environment or in a .env file.")

# Lazy import of OpenAI client to avoid failing module import if not installed
try:
    from openai import OpenAI
    openai_available = True
except Exception as e:
    OpenAI = None
    openai_available = False
    print("WARNING: openai package not available. Install with: python -m pip install openai")
    print("Import error:", e)

# Initialize OpenAI client if available and key present
client = None
if openai_available and OPENAI_API_KEY:
    try:
        client = OpenAI(api_key=OPENAI_API_KEY)
    except Exception as e:
        print("Failed to initialize OpenAI client:", e)
        client = None

app = Flask(__name__)
CORS(app)  # allow all origins in development

# Load Destinations from a JSON file located next to this module, with a safe fallback.
_destinations_path = os.path.join(os.path.dirname(__file__), "destinations.json")
try:
    with open(_destinations_path, "r", encoding="utf-8") as f:
        Destinations = json.load(f)
except Exception:
    Destinations = []

@app.route("/")
def home():
    return {"message": "Backend running!"}

@app.route("/destinations/details")
def get_destination_details():
    return jsonify(Destinations)

@app.route("/chat", methods=["POST"])
def chat():
    user_msg = request.json.get("message", "")

    if not user_msg:
        return jsonify({"reply": "Please type something."}), 400

    if not client:
        # Clear error if client not configured
        print("ERROR: OpenAI client not configured. OPENAI_API_KEY present?", bool(OPENAI_API_KEY))
        return jsonify({"reply": "Server not configured for OpenAI. Check server logs."}), 500

    try:
        # Attempt chat completion in a robust way to handle SDK differences.
        # Many newer SDKs expose chat completions via client.chat.completions.create(...)
        # and some provide responses endpoints. We try chat.completions if available.
        response = None

        # Prefer the chat completions shape if available
        if hasattr(client, "chat") and hasattr(client.chat, "completions"):
            # This matches: client.chat.completions.create(...)
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are a travel assistant."},
                    {"role": "user", "content": user_msg}
                ]
            )
            # Try to extract content generically:
            # response.choices[0].message["content"] OR response.choices[0].message.content
            ai_reply = None
            try:
                ai_reply = response.choices[0].message.get("content") \
                    if isinstance(response.choices[0].message, dict) \
                    else getattr(response.choices[0].message, "content", None)
            except Exception:
                # fallback to string conversion
                ai_reply = str(response)
        else:
            # Fallback: some SDKs use `client.responses.create(...)`
            if hasattr(client, "responses") and hasattr(client.responses, "create"):
                resp = client.responses.create(
                    model="gpt-4o-mini",
                    input=user_msg
                )
                # Try common response shapes
                ai_reply = None
                try:
                    # new Responses API shape
                    if hasattr(resp, "output") and isinstance(resp.output, list):
                        # join text fragments
                        ai_reply = " ".join([t.get("content", "") if isinstance(t, dict) else str(t) for t in resp.output])
                    else:
                        ai_reply = str(resp)
                except Exception:
                    ai_reply = str(resp)
            else:
                # No known method found on client
                return jsonify({"reply": "OpenAI SDK in use does not expose a supported method."}), 500

        # Ensure we always return a string
        if not ai_reply:
            ai_reply = "Sorry, I couldn't generate a reply."

        return jsonify({"reply": ai_reply})

    except Exception as e:
        # Print full exception to terminal for debugging (safe on local dev)
        print("OPENAI ERROR:", repr(e))
        # If the exception has an HTTP status and body (like 401), we can include limited info:
        try:
            # Some exceptions include .status_code or .args with details
            err_str = str(e)
        except Exception:
            err_str = "OpenAI error"

        # Return a sanitized message to the client (do not leak API key or stack traces)
        return jsonify({"reply": "Server error occurred while contacting OpenAI.", "error": err_str}), 500

if __name__ == "__main__":
    # Run on 0.0.0.0 if you want to access from other devices; default is 127.0.0.1
    app.run(host="127.0.0.1", port=5000, debug=True)
