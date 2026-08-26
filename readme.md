# HealthSense

A full-stack health chatbot application with a Flask backend and React frontend, featuring user authentication, real-time chat, and conversation history tracking.

## Tech Stack

**Backend**
- Flask
- Flask-SQLAlchemy + MySQL (via PyMySQL)
- Flask-CORS
- JWT authentication (PyJWT)
- NLTK for natural language processing and intent recognition
- Cryptography for secure data handling

**Frontend**
- React
- Vite

## Features

- Secure user authentication with JWT
- Real-time conversational chat interface
- Persistent conversation history per user
- Symptom-based query handling using NLP
- RESTful API architecture with modular route blueprints

## Project Structure

```
healthsense/
├── backend/
│   ├── app.py           # App factory and entry point
│   ├── config.py        # Configuration (env-based)
│   ├── extensions.py    # Flask extensions (db, etc.)
│   ├── models/          # Database models
│   ├── routes/
│   │   ├── auth.py      # Authentication routes
│   │   ├── chat.py      # Chat routes
│   │   └── history.py   # Conversation history routes
│   └── utils/
├── frontend/             # React + Vite app
├── database/
│   └── schema.sql        # Database schema
└── docs/
    ├── project_abstract.pdf
    ├── er_diagram.pdf
    └── relational_schema.pdf
```
## Getting Started

### Prerequisites

- Python 3.12+
- Node.js
- MySQL

### Backend Setup

1. Navigate to the backend folder:
```bash
   cd backend
```
2. Create a virtual environment and install dependencies:
```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
```
3. Create a `.env` file in the `backend/` folder with the following variables:
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DB=healthsense_db
SECRET_KEY=your_secret_key
JWT_SECRET=your_jwt_secret

4. Run the backend:
```bash
   python app.py
```
   The API will be available at `http://localhost:5000`.

### Frontend Setup

1. Navigate to the frontend folder and install dependencies:
```bash
   cd frontend
   npm install
   npm run dev
```
   The app will be available at `http://localhost:5173`.

## API Overview

| Route Prefix | Description |
|---|---|
| `/api/auth` | User registration and login |
| `/api/chat` | Send and receive chatbot messages |
| `/api/history` | Retrieve past conversation history |

## Database

The application uses MySQL with SQLAlchemy as the ORM. See `database/schema.sql` for the full schema, and refer to the ER diagram and relational schema documents below for a visual overview.

## Documentation

- [Project Abstract](./docs/project_abstract.pdf)
- [ER Diagram](./docs/er_diagram.pdf)
- [Relational Schema](./docs/relational_schema.pdf)