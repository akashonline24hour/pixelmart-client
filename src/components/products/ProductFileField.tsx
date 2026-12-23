"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { FileArchive } from "lucide-react";
import { toast } from "react-toastify";
import { formatBytes } from "@/lib/format";
import {
  ALLOWED_EXTENSIONS,
  MAX_FILE_BYTES,
  extensionOf,
  uploadProductFile,
} from "@/lib/storage";

export interface UploadedFile {
  key: string | null; // null means the file that is already saved with the product
  name: string;
  type: string;
  size: number;
}

const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70";

export default function ProductFileField({
  value,
  onChange,
  onUploadingChange,
}: {
  value: UploadedFile | null;
  onChange: (file: UploadedFile) => void;
  onUploadingChange?: (uploading: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_EXTENSIONS.includes(extensionOf(file.name))) {
      toast.error(
        `This file type is not allowed. Use: ${ALLOWED_EXTENSIONS.join(", ").toUpperCase()}`,
      );
      return;
    }
    if (file.size <= 0) {
      toast.error("The file looks empty");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("The file must be 50 MB or smaller");
      return;
    }

    setUploading(true);
    onUploadingChange?.(true);
    try {
      const result = await uploadProductFile(file);
      onChange({
        key: result.key,
        name: file.name,
        type: result.fileType,
        size: file.size,
      });
      toast.success("File uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-box border-2 border-dashed border-base-300 bg-base-100 p-5 text-center">
        {uploading ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <span className="loading loading-spinner loading-md text-primary" />
            <p className="text-sm font-semibold">
              Uploading to private storage...
            </p>
          </div>
        ) : value ? (
          <div className="flex flex-col items-center gap-1 py-1">
            <FileArchive size={28} className="text-primary" />
            <p className="max-w-full truncate text-sm font-semibold">
              {value.name}
            </p>
            <p className="text-xs text-base-content/60">
              {value.type} · {formatBytes(value.size)}
              {value.key === null && " · currently saved"}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1 py-1">
            <FileArchive size={28} className="text-base-content/40" />
            <p className="text-sm font-semibold">No file chosen yet</p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          hidden
          accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
          onChange={handleChange}
        />
        <button
          type="button"
          className="btn btn-outline btn-sm mt-3"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {value ? "Replace file" : "Choose file"}
        </button>
        <p className="mt-2 text-xs text-base-content/60">
          Allowed: {ALLOWED_EXTENSIONS.join(", ").toUpperCase()}. Up to 50 MB.
          The file is stored privately, and only buyers who paid can download
          it.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className={labelClass}>File type (automatic)</span>
          <input readOnly className="input w-full" value={value?.type ?? "-"} />
        </div>
        <div>
          <span className={labelClass}>File size (automatic)</span>
          <input
            readOnly
            className="input w-full"
            value={value ? formatBytes(value.size) : "-"}
          />
        </div>
      </div>
    </div>
  );
}
