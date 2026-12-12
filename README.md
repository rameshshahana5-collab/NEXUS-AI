# 🚀 NEXUS AI
### AI-Powered Career Intelligence Platform

NEXUS AI is an intelligent career assistance platform designed to help students and job seekers analyse their resumes, identify skills, evaluate resume strength, and discover suitable career paths.

## ✨ Features

- User Registration and Login
- JWT Authentication
- Resume Upload (PDF and DOCX)
- Resume Text Extraction
- Automatic Skill Identification
- Resume Strength Score
- Career Recommendations
- Skill Gap Identification
- Suggested Learning Roadmaps

## 🛠️ Technologies Used

**Frontend**
- React
- Vite
- Tailwind CSS

**Backend**
- Python
- FastAPI
- Uvicorn

**Database**
- MongoDB Atlas

**Authentication**
- JWT
- Password Hashing

## 📁 Project Structure

```text
NEXUS-AI/
├── backend/
├── docs/
├── frontend/
├── .gitignore
└── README.md
```

## 🚀 How to Run

### Backend

Open a terminal inside the backend folder:

```bash
uvicorn main:app --reload
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### Frontend

Open another terminal inside the frontend folder:

```bash
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## 🔐 Security

- Password hashing
- JWT-based authentication
- Protected API endpoints
- Environment variables for sensitive information

**Important:** Never upload `.env`, passwords, database credentials, or secret keys to GitHub.

## 🎯 Project Objective

To help students understand their existing skills, improve their resumes, identify skill gaps, and explore potential career opportunities.

## 📌 Project Status

Project development completed.

- Frontend deployed successfully on Vercel.
- Backend deployed successfully on Render.
- MongoDB Atlas connected.
- Core features implemented and tested.
- Live application available.


## 🌐 Live Application

Frontend: https://nexus-ai-phi-tawny.vercel.app/

Backend: https://nexus-ai-backend-1nxf.onrender.com/

## 👩‍💻 Author

Developed as a student portfolio project.
