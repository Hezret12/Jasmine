/** Uploads one file from the admin to `/api/media`. Throws with the server's message on failure. */
export interface UploadedFile {
  id: string;
  url: string;
  name: string;
  size: number;
  mimeType: string;
}

export async function uploadAdminFile(file: File, purpose: "image" | "document"): Promise<UploadedFile> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`/api/media?purpose=${purpose}`, { method: "POST", body });
  const data = (await response.json().catch(() => ({}))) as Partial<UploadedFile> & { error?: string };
  if (!response.ok || !data.url) throw new Error(data.error || `Upload failed (${response.status})`);
  return data as UploadedFile;
}
