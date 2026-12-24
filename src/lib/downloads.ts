import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";

// Asks the server for a 60-second link (it checks that you paid), then starts the download
export async function downloadProduct(productId: string): Promise<void> {
  try {
    const { url } = await apiFetch<{ url: string }>(`/downloads/${productId}`, {
      method: "POST",
    });
    window.location.assign(url);
  } catch (err) {
    toast.error(
      err instanceof ApiError ? err.message : "Could not start the download",
    );
  }
}
