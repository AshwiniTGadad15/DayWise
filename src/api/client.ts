const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(
    message: string,
    status: number,
    code = "api_error",
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export type ApiTask = {
  id: string;
  title: string;
  completed: boolean;
  due_at: string | null;
  created_at: string;
};

export type SecurityReview = {
  risk_level: "low" | "review" | "high";
  indicators: string[];
  disclaimer: string;
};

function getErrorDetails(payload: unknown): { message: string; code: string } {
  if (typeof payload !== "object" || payload === null) {
    return { message: "The request could not be completed.", code: "api_error" };
  }

  const record = payload as Record<string, unknown>;
  const apiError = record.error;
  if (typeof apiError === "object" && apiError !== null) {
    const details = apiError as Record<string, unknown>;
    return {
      message:
        typeof details.message === "string"
          ? details.message
          : "The request could not be completed.",
      code: typeof details.code === "string" ? details.code : "api_error",
    };
  }

  if (typeof record.detail === "string") {
    return { message: record.detail, code: "request_invalid" };
  }
  if (Array.isArray(record.detail) && record.detail.length > 0) {
    const firstError = record.detail[0];
    if (typeof firstError === "object" && firstError !== null) {
      const message = (firstError as Record<string, unknown>).msg;
      if (typeof message === "string") {
        return { message, code: "request_invalid" };
      }
    }
  }
  return { message: "The request could not be completed.", code: "api_error" };
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError(
        `Cannot reach the Daywise API at ${API_BASE_URL}. Start the backend and try again.`,
        0,
        "api_unreachable",
      );
    }
    throw error;
  }

  const body = await response.text();
  let payload: unknown = null;
  if (body) {
    try {
      payload = JSON.parse(body);
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new ApiError("The Daywise API returned invalid JSON.", response.status);
      }
      throw error;
    }
  }

  if (!response.ok) {
    const details = getErrorDetails(payload);
    throw new ApiError(details.message, response.status, details.code);
  }
  return payload as T;
}

function jsonBody(value: unknown): string {
  return JSON.stringify(value);
}

export const api = {
  chat(messages: { role: "user" | "assistant"; content: string }[]) {
    return request<{ reply: string }>("/chat", {
      method: "POST",
      body: jsonBody({ messages }),
    });
  },

  analyzeDocument(file: File) {
    const form = new FormData();
    form.append("file", file);
    return request<{
      filename: string;
      summary: string;
      extracted_characters: number;
      truncated: boolean;
    }>("/documents/analyze", { method: "POST", body: form });
  },

  reviewSecurity(text: string) {
    return request<SecurityReview>("/security/check", {
      method: "POST",
      body: jsonBody({ text }),
    });
  },

  translate(text: string, targetLanguage: string) {
    return request<{
      translated_text: string;
      source_language: string;
      target_language: string;
    }>("/translation", {
      method: "POST",
      body: jsonBody({ text, target_language: targetLanguage }),
    });
  },

  listTasks() {
    return request<ApiTask[]>("/tasks");
  },

  createTask(title: string) {
    return request<ApiTask>("/tasks", {
      method: "POST",
      body: jsonBody({ title }),
    });
  },

  updateTask(taskId: string, updates: Partial<Pick<ApiTask, "title" | "completed" | "due_at">>) {
    return request<ApiTask>(`/tasks/${encodeURIComponent(taskId)}`, {
      method: "PATCH",
      body: jsonBody(updates),
    });
  },
};
