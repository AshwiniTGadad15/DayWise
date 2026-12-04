from collections.abc import Sequence

import httpx

from ..config import settings
from ..errors import ServiceError


async def generate_reply(messages: Sequence[dict[str, str]]) -> str:
    base_url = (settings.ai_base_url or "").strip().rstrip("/")
    api_key = (settings.ai_api_key or "").strip()
    model = (settings.ai_model or "").strip()
    if not base_url or not api_key or not model:
        raise ServiceError(
            503,
            "ai_not_configured",
            "AI features are unavailable until AI_BASE_URL, AI_API_KEY, and AI_MODEL are configured.",
        )

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(30.0)) as client:
            response = await client.post(
                f"{base_url}/chat/completions",
                headers={"Authorization": f"Bearer {api_key}"},
                json={
                    "model": model,
                    "messages": list(messages),
                    "temperature": 0.4,
                },
            )
    except httpx.TimeoutException as error:
        raise ServiceError(
            504,
            "ai_provider_timeout",
            "The configured AI provider did not respond in time.",
        ) from error
    except httpx.RequestError as error:
        raise ServiceError(
            502,
            "ai_provider_unavailable",
            "The configured AI provider could not be reached.",
        ) from error

    if response.is_error:
        raise ServiceError(
            502,
            "ai_provider_error",
            "The configured AI provider rejected the request.",
        )

    try:
        payload = response.json()
        reply = payload["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError) as error:
        raise ServiceError(
            502,
            "ai_provider_invalid_response",
            "The configured AI provider returned an unsupported response.",
        ) from error

    if not isinstance(reply, str) or not reply.strip():
        raise ServiceError(
            502,
            "ai_provider_empty_response",
            "The configured AI provider returned an empty response.",
        )
    return reply.strip()
