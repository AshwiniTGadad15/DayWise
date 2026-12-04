import re
from urllib.parse import urlparse

URL_PATTERN = re.compile(r"https?://[^\s<>()]+", re.IGNORECASE)
URGENT_LANGUAGE = re.compile(
    r"\b(?:urgent|immediately|act now|final notice|account will be (?:closed|suspended))\b",
    re.IGNORECASE,
)
SENSITIVE_REQUEST = re.compile(
    r"\b(?:password|one[- ]time code|verification code|security code|pin number|social security number)\b",
    re.IGNORECASE,
)
PAYMENT_REQUEST = re.compile(
    r"\b(?:gift cards?|crypto(?:currency)?|wire transfer|bank transfer|payment app)\b",
    re.IGNORECASE,
)
SHORT_LINK_HOSTS = {"bit.ly", "tinyurl.com", "t.co", "rb.gy", "is.gd"}


def review_message(text: str) -> dict[str, object]:
    indicators: list[str] = []
    if URGENT_LANGUAGE.search(text):
        indicators.append("The message uses urgent or threatening language.")
    if SENSITIVE_REQUEST.search(text):
        indicators.append("It asks for sensitive credentials or personal information.")
    if PAYMENT_REQUEST.search(text):
        indicators.append("It mentions an unusual or hard-to-reverse payment method.")

    urls = URL_PATTERN.findall(text)
    for value in urls:
        host = (urlparse(value).hostname or "").lower()
        if host in SHORT_LINK_HOSTS:
            indicators.append("It contains a shortened link that hides its destination.")
            break
        if host.startswith("xn--") or ".xn--" in host:
            indicators.append("A link uses an internationalized domain that may be hard to verify.")
            break

    if SENSITIVE_REQUEST.search(text) and (URGENT_LANGUAGE.search(text) or PAYMENT_REQUEST.search(text)):
        risk_level = "high"
    elif indicators:
        risk_level = "review"
    else:
        risk_level = "low"

    return {
        "risk_level": risk_level,
        "indicators": indicators,
        "disclaimer": (
            "This automated check only spots a few common warning signs. "
            "It cannot verify a sender or prove that a message is safe."
        ),
    }
