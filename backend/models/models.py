from extensions import db
from datetime import datetime

class User(db.Model):
    __tablename__ = "users"

    user_id    = db.Column(db.Integer,     primary_key=True, autoincrement=True)
    username   = db.Column(db.String(50),  nullable=False, unique=True)
    email      = db.Column(db.String(100), nullable=False, unique=True)
    password   = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime,    default=datetime.utcnow)

    chats = db.relationship("ChatHistory", backref="user", lazy=True)

    def to_dict(self):
        return {
            "user_id":    self.user_id,
            "username":   self.username,
            "email":      self.email,
            "created_at": self.created_at.isoformat()
        }


class Disease(db.Model):
    __tablename__ = "diseases"

    disease_id  = db.Column(db.Integer,    primary_key=True, autoincrement=True)
    name        = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text,        nullable=False)
    symptoms    = db.Column(db.Text,        nullable=False)
    precautions = db.Column(db.Text,        nullable=False)
    severity    = db.Column(db.Enum("low", "moderate", "high"), default="moderate")

    keywords = db.relationship("Keyword", backref="disease", lazy=True)

    def to_dict(self):
        return {
            "disease_id":  self.disease_id,
            "name":        self.name,
            "description": self.description,
            "symptoms":    self.symptoms.split(", "),
            "precautions": self.precautions,
            "severity":    self.severity
        }


class Keyword(db.Model):
    __tablename__ = "keywords"

    keyword_id = db.Column(db.Integer,   primary_key=True, autoincrement=True)
    keyword    = db.Column(db.String(50), nullable=False)
    disease_id = db.Column(db.Integer,   db.ForeignKey("diseases.disease_id"), nullable=False)


class ChatHistory(db.Model):
    __tablename__ = "chat_history"

    chat_id   = db.Column(db.Integer,  primary_key=True, autoincrement=True)
    user_id   = db.Column(db.Integer,  db.ForeignKey("users.user_id"), nullable=False)
    user_msg  = db.Column(db.Text,     nullable=False)
    bot_reply = db.Column(db.Text,     nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "chat_id":   self.chat_id,
            "user_id":   self.user_id,
            "user_msg":  self.user_msg,
            "bot_reply": self.bot_reply,
            "timestamp": self.timestamp.isoformat()
        }
