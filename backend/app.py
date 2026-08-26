from flask import Flask
from flask_cors import CORS
from config import Config
from extensions import db
from routes.auth import auth_bp
from routes.chat import chat_bp
from routes.history import history_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Allow requests from any localhost port (3000, 3001, 5173, etc.)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    db.init_app(app)

    app.register_blueprint(auth_bp,    url_prefix="/api/auth")
    app.register_blueprint(chat_bp,    url_prefix="/api")
    app.register_blueprint(history_bp, url_prefix="/api")

    with app.app_context():
        db.create_all()

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)