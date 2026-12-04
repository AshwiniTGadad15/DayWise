from fastapi import APIRouter

from ..models.schemas import ChatRequest, ChatResponse
from ..services.ai_service import generate_reply

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def chat(payload: ChatRequest) -> ChatResponse:
    messages = [
        {
            "role": "system",
            "content": (
                "You are Daywise, a thoughtful and concise everyday assistant. "
                "Be warm, practical, and honest about uncertainty."
            ),
        },
        *[message.model_dump() for message in payload.messages],
    ]
    return ChatResponse(reply=await generate_reply(messages))
