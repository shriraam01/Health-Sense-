"""
chatbot_engine.py
-----------------
Simple keyword-based NLP chatbot engine.
Uses NLTK for tokenization + stemming, then matches
against disease keywords stored in the database.
"""
import re
import nltk
from nltk.stem import PorterStemmer
from models.models import Keyword, Disease

# Download required NLTK data (runs once)
try:
    nltk.data.find("tokenizers/punkt")
except LookupError:
    nltk.download("punkt")
try:
    nltk.data.find("corpora/stopwords")
except LookupError:
    nltk.download("stopwords")

from nltk.corpus import stopwords

stemmer   = PorterStemmer()
STOPWORDS = set(stopwords.words("english"))

# ── Greetings & small-talk ────────────────────────────────────
GREETINGS = {"hi", "hello", "hey", "howdy", "greetings", "good morning",
             "good afternoon", "good evening"}

FAREWELLS = {"bye", "goodbye", "see you", "take care", "thanks", "thank you"}

HELP_KEYWORDS = {"help", "what can you do", "how does this work", "options"}

EMERGENCY_KEYWORDS = {"emergency", "ambulance", "heart attack", "stroke",
                      "unconscious", "bleeding", "accident"}


def preprocess(text: str) -> list[str]:
    """Lowercase → remove punctuation → tokenize → remove stopwords → stem."""
    text   = text.lower()
    text   = re.sub(r"[^a-z0-9\s]", " ", text)
    tokens = nltk.word_tokenize(text)
    tokens = [stemmer.stem(t) for t in tokens if t not in STOPWORDS and len(t) > 1]
    return tokens


def get_response(user_message: str) -> str:
    """Main entry point: returns a bot reply string for a given user message."""
    msg_lower = user_message.lower().strip()

    # ── 1. Greetings ─────────────────────────────────────────
    if any(g in msg_lower for g in GREETINGS):
        return (
            "👋 Hello! I'm HealthBot, your personal health awareness assistant.\n\n"
            "I can help you with:\n"
            "• Information about common diseases\n"
            "• Symptom awareness\n"
            "• Precautions and prevention tips\n\n"
            "Try asking: *'What are the symptoms of dengue?'* or just describe how you're feeling."
        )

    # ── 2. Farewells ─────────────────────────────────────────
    if any(f in msg_lower for f in FAREWELLS):
        return "Take care! 🌿 Remember, if you have serious symptoms, please consult a doctor. Goodbye!"

    # ── 3. Emergency ─────────────────────────────────────────
    if any(e in msg_lower for e in EMERGENCY_KEYWORDS):
        return (
            "🚨 **This sounds like an emergency!**\n\n"
            "Please call emergency services immediately:\n"
            "• **India**: 112 (National Emergency) / 108 (Ambulance)\n"
            "• Do NOT delay — go to the nearest hospital.\n\n"
            "I am an awareness bot and cannot provide emergency medical help."
        )

    # ── 4. Help ───────────────────────────────────────────────
    if any(h in msg_lower for h in HELP_KEYWORDS):
        return (
            "🩺 **Here's what I can do:**\n\n"
            "• Ask about a **disease**: *'Tell me about malaria'*\n"
            "• Describe **symptoms**: *'I have fever and cough'*\n"
            "• Ask for **precautions**: *'How to prevent dengue?'*\n\n"
            "I cover: Cold, Flu, Dengue, Malaria, Typhoid, COVID-19, Diabetes, "
            "Hypertension, Asthma, Chickenpox and more."
        )

    # ── 5. Symptom / disease keyword matching ─────────────────
    tokens   = preprocess(user_message)
    stemmed_input = set(tokens)

    # Fetch all keywords + their diseases from DB
    all_keywords = Keyword.query.all()

    scores = {}   # disease_id → match count
    for kw_obj in all_keywords:
        stemmed_kw = stemmer.stem(kw_obj.keyword.lower())
        # Also check raw substring (for multi-word like "blood pressure")
        if stemmed_kw in stemmed_input or kw_obj.keyword.lower() in msg_lower:
            did = kw_obj.disease_id
            scores[did] = scores.get(did, 0) + 1

    if scores:
        best_id  = max(scores, key=scores.get)
        disease  = Disease.query.get(best_id)
        if disease:
            return format_disease_response(disease)

    # ── 6. Fever generic fallback ─────────────────────────────
    if "fever" in msg_lower:
        return (
            "🌡️ **Fever** can be a symptom of several conditions such as:\n"
            "Common Cold, Influenza, Dengue, Malaria, Typhoid, or COVID-19.\n\n"
            "Try telling me more symptoms you're experiencing so I can narrow it down.\n"
            "Example: *'I have fever and joint pain'*"
        )

    # ── 7. Default ────────────────────────────────────────────
    return (
        "🤔 I didn't quite understand that. I'm a health awareness bot and can help with:\n\n"
        "• Disease information (e.g., *'What is typhoid?'*)\n"
        "• Symptom checking (e.g., *'I have cough and fever'*)\n"
        "• Precautions (e.g., *'How to prevent malaria?'*)\n\n"
        "Please consult a qualified doctor for medical advice."
    )


def format_disease_response(disease) -> str:
    """Formats a Disease object into a readable chatbot reply."""
    severity_icons = {"low": "🟢", "moderate": "🟡", "high": "🔴"}
    icon = severity_icons.get(disease.severity, "⚪")

    return (
        f"**{disease.name}** {icon}\n\n"
        f"📋 **About:** {disease.description}\n\n"
        f"🤒 **Symptoms:** {disease.symptoms}\n\n"
        f"🛡️ **Precautions:** {disease.precautions}\n\n"
        f"⚠️ **Severity:** {disease.severity.capitalize()}\n\n"
        f"_Always consult a qualified doctor for proper diagnosis and treatment._"
    )
