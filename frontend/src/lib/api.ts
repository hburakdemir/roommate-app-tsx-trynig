import type { AuthResponse, Need, NeedsStats, Activity, NeedsFilter, NeedsSort, NeedsScope, User } from "../types";

const BASE = "/api";

function getToken() { return localStorage.getItem("token"); }

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

// Auth
export const api = {
  auth: {
    register: (firstName: string, lastName: string, password: string) =>
      request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify({ firstName, lastName, password }) }),
    login: (firstName: string, password: string) =>
      request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ firstName, password }) }),
  },
  users: {
    me: () => request<User>("/users/me"),
    list: () => request<User[]>("/users"),
  },
  needs: {
    list: (scope: NeedsScope = "all", filter: NeedsFilter = "all", sort: NeedsSort = "newest") =>
      request<Need[]>(`/needs?scope=${scope}&filter=${filter}&sort=${sort}`),
    stats: () => request<NeedsStats>("/needs/stats"),
    create: (title: string) =>
      request<Need>("/needs", { method: "POST", body: JSON.stringify({ title }) }),
    complete: (id: string) =>
      request<Need>(`/needs/${id}/complete`, { method: "POST" }),
    undoComplete: (id: string) =>
      request<Need>(`/needs/${id}/complete`, { method: "DELETE" }),
  },
  activity: {
    recent: (limit = 10) => request<Activity[]>(`/activity/recent?limit=${limit}`),
  },
};
