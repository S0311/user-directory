export interface User {
  id: number;
  name: string;
  age: number;
  city: string;
  state: string;
  pincode: string;
}

export interface UserInput {
  name: string;
  age: number;
  city: string;
  state: string;
  pincode: string;
}

interface ApiProblem {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const problem = (await response.json()) as ApiProblem;
      const validationMessages = Object.values(problem.errors ?? {}).flat();
      message = validationMessages[0] ?? problem.detail ?? problem.title ?? message;
    } catch {
      // Keep the HTTP status message when the server does not return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getUsers(signal?: AbortSignal): Promise<User[]> {
  return request<User[]>("/api/users", { signal });
}

export function createUser(user: UserInput): Promise<User> {
  return request<User>("/api/users", {
    method: "POST",
    body: JSON.stringify(user),
  });
}
