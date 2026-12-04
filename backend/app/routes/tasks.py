from datetime import datetime

from fastapi import APIRouter, HTTPException, Response, status

from .. import database
from ..models.schemas import TaskCreate, TaskRead, TaskUpdate

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[TaskRead])
def list_tasks() -> list[TaskRead]:
    return [TaskRead(**task) for task in database.list_tasks()]


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate) -> TaskRead:
    task = database.create_task(payload.title.strip(), payload.due_at)
    return TaskRead(**task)


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: str,
    payload: TaskUpdate,
) -> TaskRead:
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Provide at least one task field to update.",
        )
    if "title" in updates:
        title = updates["title"]
        if title is None or not title.strip():
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Task title cannot be empty.",
            )
        updates["title"] = title.strip()
    if isinstance(updates.get("due_at"), datetime):
        updates["due_at"] = updates["due_at"].isoformat()
    task = database.update_task(task_id, updates)
    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found.",
        )
    return TaskRead(**task)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: str) -> Response:
    if not database.delete_task(task_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
