from flask import Blueprint, request, jsonify
from extensions import db
from models.models import ChatHistory
from utils.chatbot_engine import get_response
from routes.auth import verify_token

chat_bp = Blueprint("chat", __name__)


@chat_bp.route("/chat", methods=["POST"])
def chat():
    # ── Auth ──────────────────────────────────────────────────
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    user_id = verify_token(token)
    if not user_id:
        return jsonify({"error": "Unauthorized. Please log in."}), 401

    # ── Input ─────────────────────────────────────────────────
    data = request.get_json()
    user_msg = data.get("message", "").strip()
    if not user_msg:
        return jsonify({"error": "Message cannot be empty"}), 400

    # ── Generate reply ────────────────────────────────────────
    bot_reply = get_response(user_msg)

    # ── Save to DB ────────────────────────────────────────────
    chat_record = ChatHistory(
        user_id   = user_id,
        user_msg  = user_msg,
        bot_reply = bot_reply
    )
    db.session.add(chat_record)
    db.session.commit()

    return jsonify({
        "reply":    bot_reply,
        "chat_id":  chat_record.chat_id,
        "timestamp": chat_record.timestamp.isoformat()
    }), 200
