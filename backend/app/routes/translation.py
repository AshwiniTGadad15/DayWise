from fastapi import APIRouter

from ..models.schemas import TranslationRequest, TranslationResponse
from ..services.ai_service import generate_reply

router = APIRouter(prefix="/translation", tags=["translation"])


@router.post("", response_model=TranslationResponse)
async def translate(payload: TranslationRequest) -> TranslationResponse:
    translated_text = await generate_reply(
        [
            {
                "role": "system",
                "content": (
                    "Translate the user's text into the requested target language. "
                    "Preserve meaning and tone. Return only the translation."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Source language: {payload.source_language}\n"
                    f"Target language: {payload.target_language}\n\n{payload.text}"
                ),
            },
        ]
    )
    return TranslationResponse(
        translated_text=translated_text,
        source_language=payload.source_language,
        target_language=payload.target_language,
    )
