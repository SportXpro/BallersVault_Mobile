import { API_URL } from "./config";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parse<T>(res: Response): Promise<T> {
  const text = await res.text();
  const body: unknown = text === "" ? {} : JSON.parse(text);
  if (!res.ok) {
    const b = body as { message?: string };
    throw new ApiError(res.status, b.message ?? `Request failed (${res.status}).`);
  }
  return body as T;
}

const auth = (token: string | null): Record<string, string> =>
  token === null ? {} : { authorization: `Bearer ${token}` };

export async function apiGet<T>(path: string, token: string | null = null): Promise<T> {
  return parse<T>(await fetch(`${API_URL}${path}`, { headers: auth(token) }));
}

export async function apiPost<T>(path: string, body: unknown, token: string | null = null): Promise<T> {
  return parse<T>(
    await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...auth(token) },
      body: JSON.stringify(body),
    }),
  );
}

export interface UploadedDocument {
  document: { id: string; sha256: string; filename: string; kind: string };
}

/** React Native multipart upload: fields first, then the file. */
export async function uploadDocument(
  token: string,
  fields: Record<string, string>,
  file: { uri: string; name: string; type: string },
): Promise<UploadedDocument> {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  // React Native's FormData accepts a { uri, name, type } descriptor for local files.
  form.append("file", file as unknown as Blob);
  return parse(await fetch(`${API_URL}/documents`, { method: "POST", headers: auth(token), body: form }));
}
