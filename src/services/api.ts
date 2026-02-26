import type { Pet, Visit, PetDocument, DashboardStats } from "@/types/pet";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/admin/login";
    throw new Error("Não autorizado");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Erro desconhecido" }));
    throw new Error(err.message || `Erro ${res.status}`);
  }

  return res.json();
}

export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: string; email: string; role: string } }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string) =>
    request<{ token: string; user: { id: string; email: string; role: string } }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
};

export const petsApi = {
  list: () => request<Pet[]>("/pets"),
  get: (id: string) => request<Pet>(`/pets/${id}`),
  create: (data: Partial<Pet>) =>
    request<Pet>("/pets", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Pet>) =>
    request<Pet>(`/pets/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    request<void>(`/pets/${id}`, { method: "DELETE" }),
  getPublic: (id: string) => request<Pet>(`/pets/${id}/public`),
};

export const visitsApi = {
  list: (petId: string) => request<Visit[]>(`/visits/${petId}`),
  create: (data: Partial<Visit>) =>
    request<Visit>("/visits", { method: "POST", body: JSON.stringify(data) }),
};

export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<{ url: string }>("/upload", { method: "POST", body: formData });
  },
};

export const documentsApi = {
  list: (petId: string) => request<PetDocument[]>(`/documents/${petId}`),
  upload: (petId: string, file: File, type: string) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("pet_id", petId);
    formData.append("type", type);
    return request<PetDocument>("/documents", { method: "POST", body: formData });
  },
};

export const dashboardApi = {
  stats: () => request<DashboardStats>("/dashboard/stats"),
};
