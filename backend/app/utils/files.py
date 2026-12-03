"""File validation, storage, and PDF text extraction for resume uploads."""
import uuid
from pathlib import Path

from pypdf import PdfReader

from app.core.config import settings


class FileValidationError(Exception):
    """Raised when an uploaded file fails validation."""


def validate_pdf(filename: str, content: bytes) -> None:
    if not filename.lower().endswith(".pdf"):
        raise FileValidationError("Only PDF files are supported.")
    if len(content) > settings.max_upload_bytes:
        raise FileValidationError(f"File exceeds {settings.MAX_UPLOAD_MB} MB limit.")
    # Magic-number check: PDFs start with "%PDF".
    if not content.startswith(b"%PDF"):
        raise FileValidationError("File does not appear to be a valid PDF.")


def save_upload(user_id: int, filename: str, content: bytes) -> str:
    """Persist the upload under UPLOAD_DIR/<user_id>/ and return the stored path."""
    base = Path(settings.UPLOAD_DIR) / str(user_id)
    base.mkdir(parents=True, exist_ok=True)
    safe_name = f"{uuid.uuid4().hex}.pdf"
    dest = base / safe_name
    dest.write_bytes(content)
    return str(dest)


def extract_pdf_text(path: str) -> str:
    reader = PdfReader(path)
    parts = [page.extract_text() or "" for page in reader.pages]
    text = "\n".join(parts).strip()
    if not text:
        raise FileValidationError(
            "Could not extract text from the PDF (is it a scanned image?)."
        )
    return text
