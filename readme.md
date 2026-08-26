# HealthBot

A full-stack health chatbot with a Flask + MySQL backend and a React + Vite frontend, featuring user authentication, real-time chat, and conversation history.

## Tech Stack

**Backend:** Flask, SQLAlchemy, MySQL (PyMySQL), JWT auth, NLTK
**Frontend:** React, Vite

## Project Structure

healthbot/
├── backend/ # Flask API (auth, chat, history routes)
├── frontend/ # React + Vite app
├── database/ # schema.sql
└── docs/ # Project abstract, ER diagram, schema


## Setup

**Backend**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
```
Create a `.env` in `backend/`:
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DB=healthbot_db
SECRET_KEY=your_secret_key
JWT_SECRET=your_jwt_secret

```bash
python app.py   # runs on localhost:5000
```

**Frontend**
```bash
cd frontend
npm install && npm run dev   # runs on localhost:5173
```

## API Routes

| Prefix | Description |
|---|---|
| `/api/auth` | Register / login |
| `/api/chat` | Chat messages |
| `/api/history` | Conversation history |

## Docs

- [Project Abstract](./docs/project_abstract.pdf)
- [ER Diagram](./docs/er_diagram.pdf)
- [Relational Schema](./docs/relational_schema.pdf)