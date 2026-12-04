from dataclasses import dataclass
from io import BytesIO
from pathlib import PurePosixPath

from docx import Document
from docx.opc.exceptions import PackageNotFoundError
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from ..errors import ServiceError

MAX_EXTRACTED_CHARACTERS = 40_000
SUPPORTED_EXTENSIONS = {".txt", ".md", ".pdf", ".docx"}


@dataclass(frozen=True)
class ExtractedDocument:
    filename: str
    text: str
    truncated: bool


def safe_filename(filename: str) -> str:
    normalized = filename.replace("\\", "/")
    return PurePosixPath(normalized).name or "document"


def extract_document(filename: str, content: bytes) -> ExtractedDocument:
    safe_name = safe_filename(filename)
    suffix = PurePosixPath(safe_name).suffix.lower()
    if suffix not in SUPPORTED_EXTENSIONS:
        raise ServiceError(
            415,
            "unsupported_document_type",
            "Upload a text, Markdown, PDF, or DOCX file.",
        )
    if not content:
        raise ServiceError(422, "empty_document", "The selected document is empty.")

    try:
        if suffix in {".txt", ".md"}:
            text = content.decode("utf-8-sig")
        elif suffix == ".pdf":
            reader = PdfReader(BytesIO(content), strict=True)
            if reader.is_encrypted:
                raise ServiceError(
                    422,
                    "encrypted_document",
                    "Password-protected PDFs cannot be processed.",
                )
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        else:
            document = Document(BytesIO(content))
            text = "\n".join(
                paragraph.text for paragraph in document.paragraphs if paragraph.text
            )
    except UnicodeDecodeError as error:
        raise ServiceError(
            422,
            "invalid_text_encoding",
            "Text documents must use UTF-8 encoding.",
        ) from error
    except (PdfReadError, ValueError, OSError, PackageNotFoundError) as error:
        raise ServiceError(
            422,
            "document_parse_failed",
            "The document could not be read. Check that the file is valid and not corrupted.",
        ) from error

    cleaned = text.strip()
    if not cleaned:
        raise ServiceError(
            422,
            "no_extractable_text",
            "No readable text was found in the document.",
        )
    truncated = len(cleaned) > MAX_EXTRACTED_CHARACTERS
    return ExtractedDocument(
        filename=safe_name,
        text=cleaned[:MAX_EXTRACTED_CHARACTERS],
        truncated=truncated,
    )
