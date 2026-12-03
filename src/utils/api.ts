import type { Task, TaskStatus } from "@/utils/tasks";

const STAFF_TOKEN_KEY = "care_access_token";
const BASE_PATH = "/api/vg_care_task/";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" = "GET",
  body?: unknown,
  query?: Record<string, string | number | undefined>,
): Promise<T> {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) search.append(key, String(value));
  }
  const qs = search.toString();
  const token = localStorage.getItem(STAFF_TOKEN_KEY);
  const response = await fetch(
    `${window.CARE_API_URL}${BASE_PATH}${path}${qs ? `?${qs}` : ""}`,
    {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    },
  );
  // Text first so empty bodies do not throw.
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Request failed with ${response.status}`,
    );
  }
  return data as T;
}

export interface TaskQuery {
  facility?: string;
  patient?: string;
  encounter?: string;
  status?: TaskStatus;
  mine?: boolean;
}

export const LIST_LIMIT = 100;

export const API = {
  list: (query: TaskQuery) =>
    request<{ count: number; results: Task[] }>("", "GET", undefined, {
      ...query,
      mine: query.mine ? "true" : undefined,
      limit: LIST_LIMIT,
    }),
  create: (body: { title: string; due_date: string; encounter: string }) =>
    request<Task>("", "POST", body),
  close: (id: string, status: "done" | "cancelled", note: string) =>
    request<Task>(`${id}/`, "PATCH", { status, note }),
};
