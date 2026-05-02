import { ApiError, apiClient } from "@/lib/api";
import type { Project } from "@/types";

export type CreateProjectUIState = "idle" | "submitting" | "success" | "error";

export interface ProjectCreateInput {
  name: string;
  client_name?: string;
  client_email?: string;
  client_phone?: string;
  event_name?: string;
  event_at?: string | null;
}

export type ProjectCreateResult = Project;

export type ProjectCreateValidationErrors = Partial<Record<keyof ProjectCreateInput, string>>;

export function normalizeProjectCreateInput(input: ProjectCreateInput): ProjectCreateInput {
  const collapse = (value: string | undefined) => (value ?? "").replace(/\s+/g, " ").trim();
  return {
    name: collapse(input.name),
    client_name: collapse(input.client_name),
    client_email: collapse(input.client_email),
    client_phone: collapse(input.client_phone),
    event_name: collapse(input.event_name),
    event_at: input.event_at ?? null,
  };
}

export function validateProjectCreateInput(input: ProjectCreateInput): ProjectCreateValidationErrors {
  const errors: ProjectCreateValidationErrors = {};
  const normalized = normalizeProjectCreateInput(input);

  if (!normalized.name) {
    errors.name = "Project name is required.";
  } else if (normalized.name.length > 120) {
    errors.name = "Project name must be 120 characters or less.";
  }

  if ((normalized.client_name ?? "").length > 120) {
    errors.client_name = "Client name must be 120 characters or less.";
  }

  if ((normalized.event_name ?? "").length > 120) {
    errors.event_name = "Event name must be 120 characters or less.";
  }

  return errors;
}

export function mapProjectCreateError(error: unknown): { fieldErrors: ProjectCreateValidationErrors; globalError: string } {
  const fallback = "We couldn't create this project right now. Please try again.";
  if (!(error instanceof ApiError)) {
    return { fieldErrors: {}, globalError: fallback };
  }

  if (error.status === 422) {
    return { fieldErrors: { name: "Please check your project details and try again." }, globalError: error.message };
  }
  if (error.status === 401) return { fieldErrors: {}, globalError: "Your session expired. Please sign in again." };
  if (error.status === 403) return { fieldErrors: {}, globalError: "You don't have permission to create projects." };
  if (error.status >= 500) return { fieldErrors: {}, globalError: "Server issue while creating project. Please retry." };

  return { fieldErrors: {}, globalError: error.message || fallback };
}

export async function createProject(payload: ProjectCreateInput): Promise<ProjectCreateResult> {
  const normalized = normalizeProjectCreateInput(payload);
  return apiClient.post<Project>("/v1/projects", normalized);
}

export async function updateProject(projectId: string, payload: Partial<ProjectCreateInput>): Promise<ProjectCreateResult> {
  const normalized = normalizeProjectCreateInput({
    name: payload.name ?? "",
    client_name: payload.client_name,
    client_email: payload.client_email,
    client_phone: payload.client_phone,
    event_name: payload.event_name,
    event_at: payload.event_at,
  });
  const patchPayload: Partial<ProjectCreateInput> = {
    ...(payload.name !== undefined ? { name: normalized.name } : {}),
    ...(payload.client_name !== undefined ? { client_name: normalized.client_name } : {}),
    ...(payload.client_email !== undefined ? { client_email: normalized.client_email } : {}),
    ...(payload.client_phone !== undefined ? { client_phone: normalized.client_phone } : {}),
    ...(payload.event_name !== undefined ? { event_name: normalized.event_name } : {}),
    ...(payload.event_at !== undefined ? { event_at: normalized.event_at } : {}),
  };
  return apiClient.patch<Project>(`/v1/projects/${projectId}`, patchPayload);
}

export async function deleteProject(projectId: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/v1/projects/${projectId}`);
}

export function combineEventDateTime(eventDate: string, eventTime: string): string | null {
  if (!eventDate) return null;
  const time = eventTime || "00:00";
  const local = new Date(`${eventDate}T${time}:00`);
  if (Number.isNaN(local.getTime())) return null;
  return local.toISOString();
}

export function toIsoFromLocalDateTime(localDateTime: string): string | null {
  if (!localDateTime) return null;
  const local = new Date(localDateTime);
  if (Number.isNaN(local.getTime())) return null;
  return local.toISOString();
}

export function toLocalDateTimeInput(eventAt?: string | null): string {
  if (!eventAt) return "";
  const date = new Date(eventAt);
  if (Number.isNaN(date.getTime())) return "";
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

export function splitEventDateTime(eventAt?: string | null): { eventDate: string; eventTime: string } {
  if (!eventAt) return { eventDate: "", eventTime: "" };
  const date = new Date(eventAt);
  if (Number.isNaN(date.getTime())) return { eventDate: "", eventTime: "" };
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return { eventDate: `${yyyy}-${mm}-${dd}`, eventTime: `${hh}:${min}` };
}

export function formatProjectStatus(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
