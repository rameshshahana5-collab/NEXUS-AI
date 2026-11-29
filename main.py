import os
import tempfile

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

from dataset import users_collection
from auth import hash_password, verify_password
from jwt_handler import create_access_token, verify_access_token
from resume import extract_resume_text

app = FastAPI(
    title="NEXUS AI",
    description="AI Powered Career Intelligence Platform",
    version="1.0.0"
)

# CORS CONFIGURATION
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# USER MODELS
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class ResumeAnalysisRequest(BaseModel):
    resume_text: str


# REGISTER API
@app.post("/register")
def register_user(user: UserRegister):
    email = str(user.email).lower()

    existing_user = users_collection.find_one({"email": email})

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = {
        "name": user.name,
        "email": email,
        "password": hash_password(user.password)
    }

    users_collection.insert_one(new_user)

    return {
        "message": "Registration successful!",
        "email": email
    }


# LOGIN API
@app.post("/login")
def login_user(user: UserLogin):
    email = str(user.email).lower()

    existing_user = users_collection.find_one({"email": email})

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        user.password,
        existing_user["password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        {"sub": existing_user["email"]}
    )

    return {
        "message": "Login successful!",
        "access_token": access_token,
        "token_type": "bearer"
    }


# PROFILE API
@app.get("/profile")
def get_profile(email: str = Depends(verify_access_token)):
    user = users_collection.find_one({"email": email})

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "message": "Profile retrieved successfully!",
        "name": user["name"],
        "email": user["email"]
    }


# RESUME UPLOAD API
@app.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    email: str = Depends(verify_access_token)
):
    filename = file.filename or ""
    extension = os.path.splitext(filename)[1].lower()

    if extension not in [".pdf", ".docx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported"
        )

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension
        ) as temp_file:

            temp_path = temp_file.name
            total_size = 0

            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > 5 * 1024 * 1024:
                    raise HTTPException(
                        status_code=400,
                        detail="File size must be under 5 MB"
                    )

                temp_file.write(chunk)

        extracted_text = extract_resume_text(temp_path)

        if not extracted_text:
            raise HTTPException(
                status_code=400,
                detail="No text found in the resume"
            )

        return {
            "message": "Resume uploaded successfully!",
            "uploaded_by": email,
            "filename": filename,
            "extracted_text": extracted_text
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        await file.close()

        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# RESUME ANALYSIS API
@app.post("/analyze-resume")
def analyze_resume(
    data: ResumeAnalysisRequest,
    email: str = Depends(verify_access_token)
):
    text = data.resume_text.lower()

    skill_categories = {
        "Programming Languages": [
            "python", "java", "c", "c++", "javascript"
        ],
        "AI and Machine Learning": [
            "machine learning",
            "deep learning",
            "artificial intelligence",
            "tensorflow",
            "pytorch",
            "scikit-learn",
            "nlp"
        ],
        "Web Development": [
            "html", "css", "react",
            "fastapi", "flask", "django", "node.js"
        ],
        "Databases": [
            "sql", "mongodb", "mysql", "postgresql"
        ],
        "Tools": [
            "git", "github", "vs code", "docker"
        ]
    }

    skills_found = {}

    for category, skills in skill_categories.items():
        matched_skills = [
            skill for skill in skills
            if skill in text
        ]

        if matched_skills:
            skills_found[category] = matched_skills

    total_skills = sum(
        len(skills) for skills in skills_found.values()
    )

    return {
        "message": "Resume analysis completed!",
        "analyzed_by": email,
        "total_skills": total_skills,
        "skills_found": skills_found
    }


# HOME API
@app.get("/")
def home():
    return {
        "message": "Welcome to NEXUS AI!",
        "status": "Backend is running successfully"
    }


# HEALTH CHECK
@app.get("/health")
def health():
    return {"status": "healthy"}