"use client";

import { useRef } from "react";
import { Plus, Trash2 } from "lucide-react";
import { MAX_PREVIEWS } from "@/lib/product-rules";
import ImageField from "@/components/ui/ImageField";

export default function PreviewImagesField({
  value,
  onChange,
  onUploadingChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  onUploadingChange?: (uploading: boolean) => void;
}) {
  // Several images can upload at once, so count them
  const uploads = useRef(0);
  const track = (uploading: boolean) => {
    uploads.current += uploading ? 1 : -1;
    onUploadingChange?.(uploads.current > 0);
  };

  const slots = value.length ? value : [""];
  const update = (index: number, url: string) =>
    onChange(slots.map((item, position) => (position === index ? url : item)));
  const remove = (index: number) =>
    onChange(slots.filter((_, position) => position !== index));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {slots.map((url, index) => (
          <div
            key={index}
            className="space-y-2 rounded-box border border-base-300 bg-base-100 p-3"
          >
            <ImageField
              label={`Preview ${index + 1}`}
              value={url}
              onChange={(next) => update(index, next)}
              onUploadingChange={track}
            />
            {slots.length > 1 && (
              <button
                type="button"
                className="btn btn-ghost btn-xs text-error"
                onClick={() => remove(index)}
              >
                <Trash2 size={14} /> Remove
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => onChange([...slots, ""])}
        disabled={slots.length >= MAX_PREVIEWS}
      >
        <Plus size={16} /> Add another preview ({slots.length}/{MAX_PREVIEWS})
      </button>
    </div>
  );
}
