from fastapi import APIRouter, File, UploadFile

from ..config import settings
from ..errors import ServiceError
from ..models.schemas import DocumentResponse
from ..services.ai_service import generate_reply
from ..services.document_service import extract_document

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("/analyze", response_model=DocumentResponse)
async def analyze_document(file: UploadFile = File(...)) -> DocumentResponse:
    filename = file.filename or ""
    try:
        content = await file.read(settings.max_upload_size_bytes + 1)
    finally:
        await file.close()

    if len(content) > settings.max_upload_size_bytes:
        raise ServiceError(
            413,
            "document_too_large",
            f"Documents must be {settings.max_upload_size_mb} MB or smaller.",
        )

    extracted = extract_document(filename, content)
    summary = await generate_reply(
        [
            {
                "role": "system",
                "content": (
                    "Summarize the supplied document in clear language. "
                    "Separate key points from dates or action items when present. "
                    "Do not invent details that are not in the document."
                ),
            },
            {
                "role": "user",
                "content": f"Summarize this document:\n\n{extracted.text}",
            },
        ]
    )
    return DocumentResponse(
        filename=extracted.filename,
        summary=summary,
        extracted_characters=len(extracted.text),
        truncated=extracted.truncated,
    )
