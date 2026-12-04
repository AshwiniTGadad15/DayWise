from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ChatMessage(StrictModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=8_000)


class ChatRequest(StrictModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=40)

    @model_validator(mode="after")
    def validate_conversation(self) -> "ChatRequest":
        if self.messages[-1].role != "user":
            raise ValueError("The most recent message must be from the user.")
        if sum(len(message.content) for message in self.messages) > 40_000:
            raise ValueError("Conversation content must be 40,000 characters or fewer.")
        return self


class ChatResponse(BaseModel):
    reply: str


class TranslationRequest(StrictModel):
    text: str = Field(min_length=1, max_length=8_000)
    target_language: str = Field(min_length=2, max_length=60)
    source_language: str = Field(default="auto-detect", min_length=2, max_length=60)


class TranslationResponse(BaseModel):
    translated_text: str
    source_language: str
    target_language: str


class DocumentResponse(BaseModel):
    filename: str
    summary: str
    extracted_characters: int
    truncated: bool


class SecurityRequest(StrictModel):
    text: str = Field(min_length=1, max_length=20_000)


class SecurityResponse(BaseModel):
    risk_level: Literal["low", "review", "high"]
    indicators: list[str]
    disclaimer: str


class TaskCreate(StrictModel):
    title: str = Field(min_length=1, max_length=200)
    due_at: datetime | None = None

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str) -> str:
        title = value.strip()
        if not title:
            raise ValueError("Task title cannot be empty.")
        return title


class TaskUpdate(StrictModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    completed: bool | None = None
    due_at: datetime | None = None

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        title = value.strip()
        if not title:
            raise ValueError("Task title cannot be empty.")
        return title


class TaskRead(BaseModel):
    id: str
    title: str
    completed: bool
    due_at: datetime | None
    created_at: datetime


class HealthResponse(BaseModel):
    status: Literal["ok"]
    environment: str
