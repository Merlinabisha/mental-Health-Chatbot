from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
import os

from auth import auth_bp
from chat import chat_bp
from admin import admin_bp

load_dotenv()

app = Flask(__name__)
# Enable CORS for all domains on all routes
CORS(app, resources={r"/*": {"origins": "*"}})

app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "super-secret")
jwt = JWTManager(app)

@jwt.unauthorized_loader
def unauthorized_response(callback):
    print(f"DEBUG: JWT Unauthorized: {callback}")
    return jsonify({"message": "Missing Authorization Header", "error": callback}), 401

@jwt.invalid_token_loader
def invalid_token_response(callback):
    print(f"DEBUG: JWT Invalid: {callback}")
    return jsonify({"message": "Invalid Token", "error": callback}), 422

@jwt.expired_token_loader
def expired_token_response(jwt_header, jwt_payload):
    print(f"DEBUG: JWT Expired: {jwt_payload}")
    return jsonify({"message": "Token Expired"}), 401

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(chat_bp, url_prefix='/api/chat')
app.register_blueprint(admin_bp, url_prefix='/api/admin')

@app.route('/')
def index():
    return jsonify({"message": "Chatbot API is running"})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
