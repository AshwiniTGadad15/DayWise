from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app import database
from app.main import app
from app.services import ai_service


def test_task_database_uses_mongodb_when_configured(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    class MemoryCursor:
        def __init__(self, documents: list[dict[str, object]]) -> None:
            self.documents = documents

        def sort(self, key: str, direction: int) -> "MemoryCursor":
            self.documents.sort(key=lambda document: str(document[key]), reverse=direction < 0)
            return self

        def __iter__(self) -> Iterator[dict[str, object]]:
            return iter(self.documents)

    class MemoryCollection:
        def __init__(self) -> None:
            self.documents: list[dict[str, object]] = []

        def find(
            self,
            _query: dict[str, object],
            _projection: dict[str, int],
        ) -> MemoryCursor:
            return MemoryCursor([document.copy() for document in self.documents])

        def insert_one(self, document: dict[str, object]) -> None:
            self.documents.append(document.copy())

        def find_one(
            self,
            query: dict[str, object],
            _projection: dict[str, int],
        ) -> dict[str, object] | None:
            return next(
                (document.copy() for document in self.documents if document["id"] == query["id"]),
                None,
            )

        def find_one_and_update(
            self,
            query: dict[str, object],
            update: dict[str, dict[str, object]],
            *,
            projection: dict[str, int],
            return_document: object,
        ) -> dict[str, object] | None:
            for index, stored in enumerate(self.documents):
                if stored["id"] == query["id"]:
                    document = stored.copy()
                    document.update(update["$set"])
                    self.documents[index] = document
                    return document
            return None

        def delete_one(self, query: dict[str, object]) -> object:
            for index, document in enumerate(self.documents):
                if document["id"] == query["id"]:
                    del self.documents[index]
                    return type("DeleteResult", (), {"deleted_count": 1})()
            return type("DeleteResult", (), {"deleted_count": 0})()

    collection = MemoryCollection()
    monkeypatch.setattr(settings, "mongodb_uri", "mongodb+srv://example.invalid")
    monkeypatch.setattr(database, "_mongo_tasks", lambda: collection)

    created = database.create_task("Mongo task", None)
    assert database.list_tasks() == [created]

    task_id = created["id"]
    assert isinstance(task_id, str)
    updated = database.update_task(task_id, {"completed": True})
    assert updated is not None
    assert updated["completed"] == 1
    assert database.delete_task(task_id) is True
    assert database.list_tasks() == []


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    database_path = tmp_path / "test.sqlite3"
    monkeypatch.setattr(settings, "database_path", database_path)
    with TestClient(app) as test_client:
        yield test_client


def test_health_endpoint(client: TestClient) -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_tasks_can_be_created_listed_updated_and_deleted(client: TestClient) -> None:
    created = client.post("/api/v1/tasks", json={"title": "Plan a quiet morning"})
    assert created.status_code == 201
    task = created.json()
    assert task["title"] == "Plan a quiet morning"
    assert task["completed"] is False

    listed = client.get("/api/v1/tasks")
    assert [item["id"] for item in listed.json()] == [task["id"]]

    updated = client.patch(
        f"/api/v1/tasks/{task['id']}",
        json={"completed": True, "title": "Plan a gentle morning"},
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Plan a gentle morning"
    assert updated.json()["completed"] is True

    deleted = client.delete(f"/api/v1/tasks/{task['id']}")
    assert deleted.status_code == 204
    assert client.get("/api/v1/tasks").json() == []


def test_task_validation_and_missing_task_errors(client: TestClient) -> None:
    assert client.post("/api/v1/tasks", json={"title": "   "}).status_code == 422
    assert client.post("/api/v1/tasks", json={"title": "  A valid intention  "}).json()["title"] == "A valid intention"
    assert client.patch("/api/v1/tasks/missing", json={"title": "   "}).status_code == 422
    assert client.patch("/api/v1/tasks/missing", json={}).status_code == 422
    assert client.patch("/api/v1/tasks/missing", json={"completed": True}).status_code == 404
    assert client.delete("/api/v1/tasks/missing").status_code == 404


def test_tasks_persist_across_app_lifespans(client: TestClient) -> None:
    created = client.post("/api/v1/tasks", json={"title": "Keep this intention"})
    assert created.status_code == 201

    with TestClient(app) as restarted_client:
        listed = restarted_client.get("/api/v1/tasks")

    assert [task["title"] for task in listed.json()] == ["Keep this intention"]


def test_security_check_flags_urgent_credential_requests(client: TestClient) -> None:
    response = client.post(
        "/api/v1/security/check",
        json={"text": "Urgent! Send your password now or your account will be suspended."},
    )

    assert response.status_code == 200
    assert response.json()["risk_level"] == "high"
    assert len(response.json()["indicators"]) >= 2


def test_security_check_does_not_claim_to_prove_safety(client: TestClient) -> None:
    response = client.post(
        "/api/v1/security/check",
        json={"text": "Hello, are you free for lunch tomorrow?"},
    )

    assert response.status_code == 200
    assert response.json()["risk_level"] == "low"
    assert "cannot verify" in response.json()["disclaimer"]


def test_chat_is_explicitly_unavailable_without_provider_configuration(
    client: TestClient,
) -> None:
    response = client.post(
        "/api/v1/chat",
        json={"messages": [{"role": "user", "content": "Help me plan my day"}]},
    )

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "ai_not_configured"


def test_chat_uses_configured_openai_compatible_provider(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(settings, "ai_base_url", "https://api.openai.com/v1/")
    monkeypatch.setattr(settings, "ai_api_key", "test-api-key")
    monkeypatch.setattr(settings, "ai_model", "test-model")
    requests: list[tuple[str, dict[str, str], dict[str, object]]] = []

    class MockResponse:
        is_error = False

        def json(self) -> dict[str, object]:
            return {"choices": [{"message": {"content": "Let's take one step at a time."}}]}

    class MockAsyncClient:
        def __init__(self, **_kwargs: object) -> None:
            pass

        async def __aenter__(self) -> "MockAsyncClient":
            return self

        async def __aexit__(self, *_args: object) -> None:
            return None

        async def post(
            self,
            url: str,
            *,
            headers: dict[str, str],
            json: dict[str, object],
        ) -> MockResponse:
            requests.append((url, headers, json))
            return MockResponse()

    monkeypatch.setattr(ai_service.httpx, "AsyncClient", MockAsyncClient)

    response = client.post(
        "/api/v1/chat",
        json={"messages": [{"role": "user", "content": "Help me plan my day"}]},
    )

    assert response.status_code == 200
    assert response.json()["reply"] == "Let's take one step at a time."
    assert len(requests) == 1
    url, headers, payload = requests[0]
    assert url == "https://api.openai.com/v1/chat/completions"
    assert headers["Authorization"] == "Bearer test-api-key"
    assert payload["model"] == "test-model"


def test_document_endpoint_validates_type_before_ai_call(client: TestClient) -> None:
    response = client.post(
        "/api/v1/documents/analyze",
        files={"file": ("file.exe", b"not a document", "application/octet-stream")},
    )

    assert response.status_code == 415
    assert response.json()["error"]["code"] == "unsupported_document_type"


def test_document_endpoint_rejects_files_over_configured_limit(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(settings, "max_upload_size_mb", 1)
    response = client.post(
        "/api/v1/documents/analyze",
        files={
            "file": (
                "notes.txt",
                b"x" * (1024 * 1024 + 1),
                "text/plain",
            )
        },
    )

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "document_too_large"


def test_document_endpoint_extracts_text_but_needs_ai_for_summary(
    client: TestClient,
) -> None:
    response = client.post(
        "/api/v1/documents/analyze",
        files={"file": ("notes.txt", b"Daywise test note", "text/plain")},
    )

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "ai_not_configured"


def test_translation_is_explicitly_unavailable_without_provider_configuration(
    client: TestClient,
) -> None:
    response = client.post(
        "/api/v1/translation",
        json={"text": "Good morning", "target_language": "Hindi"},
    )

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "ai_not_configured"
