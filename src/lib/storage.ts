import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { apiFetch } from "@/lib/api";

export const MAX_FILE_BYTES = 50 * 1024 * 1024;

// Must match the server's allowed list
export const ALLOWED_EXTENSIONS = [
  "zip",
  "pdf",
  "psd",
  "ai",
  "fig",
  "svg",
  "png",
  "jpg",
  "jpeg",
  "epub",
  "mp4",
  "mp3",
  "ttf",
  "otf",
];

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? "" : name.slice(dot + 1).toLowerCase();
}

let supabase: SupabaseClient | undefined;

function getSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("File storage is not configured");

  supabase ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return supabase;
}

// 1. Ask our server for a one-time upload link (it checks the file type and size)
// 2. Send the file straight to the private bucket
export async function uploadProductFile(
  file: File,
): Promise<{ key: string; fileType: string }> {
  const target = await apiFetch<{
    path: string;
    token: string;
    bucket: string;
    fileType: string;
  }>("/products/upload-url", {
    method: "POST",
    body: { fileName: file.name, fileSize: file.size },
  });

  const { error } = await getSupabase()
    .storage.from(target.bucket)
    .uploadToSignedUrl(target.path, target.token, file);

  if (error) throw new Error(error.message || "Upload failed");
  return { key: target.path, fileType: target.fileType };
}
