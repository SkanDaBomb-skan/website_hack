from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import requests
import os

app = Flask(__name__)
CORS(app)

# Load the n8n workflow JSON to extract the Webhook ID
JSON_PATH = "UCAR RAG Chatbot.json"
N8N_BASE_URL = os.environ.get("N8N_BASE_URL", "http://localhost:5678")

def get_webhook_url():
    try:
        with open(JSON_PATH, "r", encoding="utf-8") as f:
            workflow = json.load(f)
            
        # Find the chatTrigger node to get the webhookId
        for node in workflow.get("nodes", []):
            if node.get("type") == "@n8n/n8n-nodes-langchain.chatTrigger":
                webhook_id = node.get("webhookId")
                # Use webhook for production, or webhook-test for testing
                return f"{N8N_BASE_URL}/webhook/{webhook_id}"
                
    except Exception as e:
        print(f"Error loading {JSON_PATH}: {e}")
    
    # Fallback if parsing fails
    return f"{N8N_BASE_URL}/webhook/3d7dda57-0875-4a2e-b42a-c9b98d7d936e"

WEBHOOK_URL = get_webhook_url()
print(f"🔗 Linked to n8n Webhook: {WEBHOOK_URL}")

@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Receives a message from the UCAR Dashboard frontend,
    forwards it to the n8n RAG Chatbot webhook, and returns the response.
    """
    data = request.json
    if not data or 'message' not in data:
        return jsonify({"error": "No message provided"}), 400
        
    user_message = data['message']
    session_id = data.get('sessionId', 'ucar-default-session')
    
    print(f"👤 User: {user_message}")
    
    try:
        # n8n Chat Trigger expects 'chatInput' and 'sessionId'
        n8n_payload = {
            "chatInput": user_message,
            "sessionId": session_id
        }
        
        response = requests.post(WEBHOOK_URL, json=n8n_payload, timeout=30)
        response.raise_for_status()
        
        # n8n Chat Trigger typically returns {"output": "..."}
        n8n_data = response.json()
        ai_reply = n8n_data.get('output', "Error: No output from n8n")
        
        # Convert plain text to HTML for the dashboard frontend
        html_reply = ai_reply.replace("\n", "<br>")
        
        print(f"🤖 AI: {ai_reply[:50]}...")
        
        return jsonify({
            "response": html_reply,
            "source": "n8n_rag"
        })
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Error communicating with n8n: {e}")
        return jsonify({
            "error": "Failed to connect to the RAG Chatbot backend. Ensure n8n is running and the workflow is active.",
            "details": str(e)
        }), 502

if __name__ == '__main__':
    print("🚀 Starting Flask Chatbot Bridge on port 5000...")
    print(f"Make sure to activate the workflow in n8n!")
    app.run(host='0.0.0.0', port=5000, debug=True)
