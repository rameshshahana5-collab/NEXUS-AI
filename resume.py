import fitz
from docx import Document
import os


def extract_resume_text(file_path: str):

    extension = os.path.splitext(file_path)[1].lower()

    text = ""

    if extension == ".pdf":
        pdf = fitz.open(file_path)

        for page in pdf:
            text += page.get_text()

        pdf.close()

    elif extension == ".docx":
        document = Document(file_path)

        for paragraph in document.paragraphs:
            text += paragraph.text + "\n"

    else:
        raise ValueError("Unsupported file format. Upload PDF or DOCX.")

    return text.strip()