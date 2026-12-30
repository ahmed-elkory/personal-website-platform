import { apiRequest } from "./browser-api";
import type {
  AdminMessageResponse,
  ContactMessageStatus,
} from "./types";

export async function getAdminMessages(
  status?: ContactMessageStatus,
): Promise<AdminMessageResponse[]> {
  const query = status
    ? `?status=${encodeURIComponent(status)}`
    : "";

  return apiRequest<AdminMessageResponse[]>(
    `/admin/messages${query}`,
  );
}

export async function getAdminMessage(
  id: number,
): Promise<AdminMessageResponse> {
  return apiRequest<AdminMessageResponse>(
    `/admin/messages/${id}`,
  );
}

export async function updateAdminMessageStatus(
  id: number,
  status: ContactMessageStatus,
): Promise<AdminMessageResponse> {
  return apiRequest<AdminMessageResponse>(
    `/admin/messages/${id}/status`,
    {
      method: "PATCH",
      body: { status },
    },
  );
}

export async function getUnreadMessageCount(): Promise<number> {
  return apiRequest<number>("/admin/messages/unread-count");
}

export async function trashAdminMessage(
  id: number,
): Promise<AdminMessageResponse> {
  return apiRequest<AdminMessageResponse>(
    `/admin/messages/${id}`,
    {
      method: "DELETE",
    },
  );
}

export async function restoreAdminMessage(
  id: number,
): Promise<AdminMessageResponse> {
  return apiRequest<AdminMessageResponse>(
    `/admin/messages/${id}/restore`,
    {
      method: "PATCH",
    },
  );
}

export async function permanentlyDeleteAdminMessage(
  id: number,
): Promise<void> {
  return apiRequest<void>(
    `/admin/messages/${id}/permanent`,
    {
      method: "DELETE",
    },
  );
}