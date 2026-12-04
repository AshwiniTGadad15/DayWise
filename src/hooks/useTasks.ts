import { useCallback, useEffect, useState } from "react";
import { api, type ApiTask } from "../api/client";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "The task request failed.";
}

export function useTasks() {
  const [tasks, setTasks] = useState<ApiTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.listTasks()
      .then((items) => {
        if (active) setTasks(items);
      })
      .catch((requestError: unknown) => {
        if (active) setError(errorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const addTask = useCallback(async (title: string) => {
    setError("");
    try {
      const task = await api.createTask(title);
      setTasks((current) => [task, ...current]);
      return true;
    } catch (requestError) {
      setError(errorMessage(requestError));
      return false;
    }
  }, []);

  const updateTask = useCallback(async (
    taskId: string,
    updates: Partial<Pick<ApiTask, "title" | "completed" | "due_at">>,
  ) => {
    setError("");
    try {
      const updated = await api.updateTask(taskId, updates);
      setTasks((current) =>
        current.map((task) => task.id === updated.id ? updated : task),
      );
      return true;
    } catch (requestError) {
      setError(errorMessage(requestError));
      return false;
    }
  }, []);

  return { tasks, loading, error, addTask, updateTask };
}
