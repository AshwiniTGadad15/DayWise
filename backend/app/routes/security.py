from fastapi import APIRouter

from ..models.schemas import SecurityRequest, SecurityResponse
from ..services.security_service import review_message

router = APIRouter(prefix="/security", tags=["security"])


@router.post("/check", response_model=SecurityResponse)
def check_message(payload: SecurityRequest) -> SecurityResponse:
    return SecurityResponse(**review_message(payload.text))
