import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator
from uuid import uuid4

from pymongo import DESCENDING, MongoClient, ReturnDocument
from pymongo.collection import Collection

from .config import settings

_mongo_client: MongoClient | None = None
_TASK_PROJECTION = {
    "_id": 0,
    "id": 1,
    "title": 1,
    "completed": 1,
    "due_at": 1,
    "created_at": 1,
}


@contextmanager
def connection(database_path: Path | None = None) -> Iterator[sqlite3.Connection]:
    path = database_path or settings.resolved_database_path
    path.parent.mkdir(parents=True, exist_ok=True)
    database = sqlite3.connect(path, timeout=10)
    database.row_factory = sqlite3.Row
    database.execute("PRAGMA foreign_keys = ON")
    try:
        yield database
        database.commit()
    except Exception:
        database.rollback()
        raise
    finally:
        database.close()


def _uses_mongodb(database_path: Path | None) -> bool:
    return database_path is None and bool(settings.mongodb_uri)


def _get_mongo_client() -> MongoClient:
    global _mongo_client
    if _mongo_client is None:
        if not settings.mongodb_uri:
            raise RuntimeError("MONGODB_URI is not configured.")
        _mongo_client = MongoClient(
            settings.mongodb_uri,
            serverSelectionTimeoutMS=5000,
        )
    return _mongo_client


def _mongo_tasks() -> Collection:
    return _get_mongo_client()[settings.mongodb_database]["tasks"]


def initialize_database(database_path: Path | None = None) -> None:
    if _uses_mongodb(database_path):
        client = _get_mongo_client()
        client.admin.command("ping")
        collection = _mongo_tasks()
        collection.create_index("id", unique=True)
        collection.create_index([("created_at", DESCENDING)])
        return

    with connection(database_path) as database:
        database.execute(
            """
            CREATE TABLE IF NOT EXISTS tasks (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
                completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
                due_at TEXT,
                created_at TEXT NOT NULL
            )
            """
        )


def list_tasks(database_path: Path | None = None) -> list[dict[str, object]]:
    if _uses_mongodb(database_path):
        return list(
            _mongo_tasks()
            .find({}, _TASK_PROJECTION)
            .sort("created_at", DESCENDING)
        )

    with connection(database_path) as database:
        rows = database.execute(
            "SELECT id, title, completed, due_at, created_at "
            "FROM tasks ORDER BY created_at DESC"
        ).fetchall()
    return [dict(row) for row in rows]


def create_task(
    title: str,
    due_at: datetime | None,
    database_path: Path | None = None,
) -> dict[str, object]:
    task = {
        "id": uuid4().hex,
        "title": title,
        "completed": 0,
        "due_at": due_at.isoformat() if due_at else None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    if _uses_mongodb(database_path):
        _mongo_tasks().insert_one(task)
        return task

    with connection(database_path) as database:
        database.execute(
            "INSERT INTO tasks (id, title, completed, due_at, created_at) "
            "VALUES (:id, :title, :completed, :due_at, :created_at)",
            task,
        )
    return task


def update_task(
    task_id: str,
    updates: dict[str, object],
    database_path: Path | None = None,
) -> dict[str, object] | None:
    columns = {
        "title": "title",
        "completed": "completed",
        "due_at": "due_at",
    }
    assignments: list[str] = []
    values: dict[str, object] = {"id": task_id}
    for key, value in updates.items():
        column = columns.get(key)
        if column is None:
            raise ValueError(f"Unsupported task field: {key}")
        assignments.append(f"{column} = :{key}")
        values[key] = int(value) if key == "completed" else value

    if _uses_mongodb(database_path):
        collection = _mongo_tasks()
        if not assignments:
            return collection.find_one(
                {"id": task_id},
                _TASK_PROJECTION,
            )
        return collection.find_one_and_update(
            {"id": task_id},
            {"$set": {key: value for key, value in values.items() if key != "id"}},
            projection={"_id": 0},
            return_document=ReturnDocument.AFTER,
        )

    if not assignments:
        with connection(database_path) as database:
            row = database.execute(
                "SELECT id, title, completed, due_at, created_at "
                "FROM tasks WHERE id = ?",
                (task_id,),
            ).fetchone()
        return dict(row) if row else None

    with connection(database_path) as database:
        result = database.execute(
            f"UPDATE tasks SET {', '.join(assignments)} WHERE id = :id",
            values,
        )
        if result.rowcount == 0:
            return None
        row = database.execute(
            "SELECT id, title, completed, due_at, created_at "
            "FROM tasks WHERE id = ?",
            (task_id,),
        ).fetchone()
    return dict(row) if row else None


def delete_task(task_id: str, database_path: Path | None = None) -> bool:
    if _uses_mongodb(database_path):
        return _mongo_tasks().delete_one({"id": task_id}).deleted_count > 0

    with connection(database_path) as database:
        result = database.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    return result.rowcount > 0


def close_database() -> None:
    global _mongo_client
    if _mongo_client is not None:
        _mongo_client.close()
        _mongo_client = None
