import os
import io
import uuid
from typing import Tuple
from fastapi import HTTPException, status
from ..config import settings

def validate_file(filename: str, data: bytes) -> None:
    if len(data) > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {settings.MAX_FILE_SIZE // (1024 * 1024)}MB."
        )
    
    ext = os.path.splitext(filename)[1].lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file format '{ext}'. Allowed formats: {', '.join(settings.ALLOWED_EXTENSIONS)}"
        )
    
    if len(data) == 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Uploaded file is empty."
        )

def extract_text_from_file(filename: str, data: bytes) -> str:
    ext = os.path.splitext(filename)[1].lower()
    text = ""
    
    if ext == ".txt":
        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            text = data.decode("latin-1", errors="ignore")
            
    elif ext == ".pdf":
        try:
            import pdfplumber
            with pdfplumber.open(io.BytesIO(data)) as pdf:
                pages_text = [page.extract_text() or "" for page in pdf.pages]
                text = "\n".join(pages_text)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Failed to read PDF document: {str(e)}"
            )
            
    elif ext == ".docx":
        try:
            import docx
            doc = docx.Document(io.BytesIO(data))
            text = "\n".join([p.text for p in doc.paragraphs if p.text.strip()])
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Failed to read DOCX document: {str(e)}"
            )
            
    cleaned = clean_text(text)
    if len(cleaned) < 25:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Extracted text is too short or unreadable. Please provide a valid syllabus document."
        )
    return cleaned

def clean_text(text: str) -> str:
    import re
    if not text:
        return ""
    text = re.sub(r"\r", "", text)
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()

def save_uploaded_file(filename: str, data: bytes) -> Tuple[str, str]:
    ext = os.path.splitext(filename)[1].lower()
    stored_name = f"{uuid.uuid4().hex}_{os.path.basename(filename)}"
    file_path = os.path.join(settings.UPLOAD_DIR, stored_name)
    
    with open(file_path, "wb") as f:
        f.write(data)
        
    return stored_name, file_path
