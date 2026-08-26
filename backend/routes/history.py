from flask import Blueprint, jsonify, request
from models.models import ChatHistory
from routes.auth import verify_token

history_bp = Blueprint("history", __name__)


@history_bp.route("/history", methods=["GET"])
def get_history():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    user_id = verify_token(token)
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    # Optional: limit via query param, e.g. /api/history?limit=20
    limit = request.args.get("limit", 50, type=int)

    chats = (ChatHistory.query
             .filter_by(user_id=user_id)
             .order_by(ChatHistory.timestamp.desc())
             .limit(limit)
             .all())

    return jsonify({
        "history": [c.to_dict() for c in reversed(chats)]
    }), 200


@history_bp.route("/history", methods=["DELETE"])
def clear_history():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    user_id = verify_token(token)
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    ChatHistory.query.filter_by(user_id=user_id).delete()
    from extensions import db
    db.session.commit()
    return jsonify({"message": "Chat history cleared"}), 200
