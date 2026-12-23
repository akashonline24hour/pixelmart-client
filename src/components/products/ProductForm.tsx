"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { toast } from "react-toastify";
import { ApiError, apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import {
  MAX_PREVIEWS,
  MAX_PRICE,
  MAX_TAGS,
  MIN_PRICE,
  parseTags,
} from "@/lib/product-rules";
import type { Category, Product } from "@/types/product";
import ImageField from "@/components/ui/ImageField";
import PreviewImagesField from "@/components/products/PreviewImagesField";
import ProductFileField, {
  type UploadedFile,
} from "@/components/products/ProductFileField";

const BACK_HREF = "/dashboard/seller/products";

const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70";

function isHttps(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="card border border-base-300 bg-base-100">
      <div className="card-body gap-5">
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          {description && (
            <p className="text-sm text-base-content/70">{description}</p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const editing = Boolean(product);

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [shortDescription, setShortDescription] = useState(
    product?.shortDescription ?? "",
  );
  const [description, setDescription] = useState(product?.description ?? "");
  const [thumbnail, setThumbnail] = useState(product?.thumbnail ?? "");
  const [previews, setPreviews] = useState<string[]>(
    product?.previewImages.length ? product.previewImages : [""],
  );
  const [file, setFile] = useState<UploadedFile | null>(
    product
      ? {
          key: null,
          name: product.fileName,
          type: product.fileType,
          size: product.fileSize,
        }
      : null,
  );
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [discountPrice, setDiscountPrice] = useState(
    product?.discountPrice ? String(product.discountPrice) : "",
  );
  const [tagsText, setTagsText] = useState(product?.tags.join(", ") ?? "");

  const [thumbUploading, setThumbUploading] = useState(false);
  const [previewUploading, setPreviewUploading] = useState(false);
  const [fileUploading, setFileUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const uploading = thumbUploading || previewUploading || fileUploading;
  const tags = parseTags(tagsText);
  const priceNumber = Number(price);
  const discountNumber = discountPrice.trim() ? Number(discountPrice) : null;

  useEffect(() => {
    let cancelled = false;
    apiFetch<Category[]>("/categories", { auth: false })
      .then((data) => {
        if (!cancelled) setCategories(data);
      })
      .catch(() => toast.error("Could not load the categories"));
    return () => {
      cancelled = true;
    };
  }, []);

  function validate(): string | null {
    if (name.trim().length < 3 || name.trim().length > 100)
      return "Product name must be 3 to 100 characters";
    if (!category) return "Choose a category";
    if (
      shortDescription.trim().length < 10 ||
      shortDescription.trim().length > 160
    )
      return "Short description must be 10 to 160 characters";
    if (description.trim().length < 30 || description.trim().length > 5000)
      return "Full description must be 30 to 5000 characters";
    if (!isHttps(thumbnail.trim()))
      return "Add a thumbnail image (a link starting with https:// or an upload)";

    const links = previews.map((url) => url.trim()).filter(Boolean);
    if (links.length < 1) return "Add at least one preview image";
    if (links.length > MAX_PREVIEWS)
      return `Use at most ${MAX_PREVIEWS} preview images`;
    if (!links.every(isHttps))
      return "Every preview image must be a link starting with https://";

    if (!file) return "Upload the product file";
    if (uploading) return "Please wait for the uploads to finish";

    if (
      !Number.isFinite(priceNumber) ||
      priceNumber < MIN_PRICE ||
      priceNumber > MAX_PRICE
    )
      return `Regular price must be between $${MIN_PRICE} and $${MAX_PRICE}`;
    if (discountNumber !== null) {
      if (!Number.isFinite(discountNumber) || discountNumber < MIN_PRICE)
        return "Discount price must be at least $0.50";
      if (discountNumber >= priceNumber)
        return "Discount price must be lower than the regular price";
    }

    if (tags.length < 1 || tags.length > MAX_TAGS)
      return `Add 1 to ${MAX_TAGS} tags, separated by commas`;
    if (tags.some((tag) => tag.length < 2 || tag.length > 30))
      return "Each tag must be 2 to 30 characters";
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }

    const body = {
      name: name.trim(),
      category,
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      thumbnail: thumbnail.trim(),
      previewImages: previews.map((url) => url.trim()).filter(Boolean),
      price: priceNumber,
      discountPrice: discountNumber,
      tags,
      // Empty means "keep the file that is already saved"
      fileKey: file?.key ?? "",
    };

    setSaving(true);
    try {
      const result = product
        ? await apiFetch<{ message: string }>(`/products/${product._id}`, {
            method: "PUT",
            body,
          })
        : await apiFetch<{ message: string }>("/products", {
            method: "POST",
            body,
          });

      toast.success(result.message);
      router.push(BACK_HREF);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        toast.error("Your session expired. Please log in again.");
        router.replace(
          `/login?redirect=${encodeURIComponent(window.location.pathname)}`,
        );
        return;
      }
      toast.error(
        err instanceof ApiError ? err.message : "Could not save the product",
      );
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {product?.status === "rejected" && (
        <div role="alert" className="alert alert-error alert-soft">
          <TriangleAlert size={20} />
          <div>
            <p className="font-bold">This product was rejected</p>
            <p className="text-sm">Reason: {product.rejectionReason}</p>
            <p className="text-sm">
              Fix the problem and save to send it for approval again.
            </p>
          </div>
        </div>
      )}
      {product?.status === "approved" && (
        <div role="alert" className="alert alert-info alert-soft text-sm">
          Changing the name, category, descriptions, images, price, tags or file
          sends the product back for approval. Changing only the discount does
          not.
        </div>
      )}

      <Section title="Basic information">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className={labelClass}>Product name</span>
            <input
              className="input w-full"
              placeholder="e.g. Nova SaaS Landing Page Kit"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div>
            <span className={labelClass}>Category</span>
            <select
              className="select w-full"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Choose a category</option>
              {categories.map((item) => (
                <option key={item._id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className={labelClass}>Tags</span>
            <input
              className="input w-full"
              placeholder="landing page, saas, react"
              value={tagsText}
              onChange={(event) => setTagsText(event.target.value)}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span key={tag} className="badge badge-soft badge-primary">
                  {tag}
                </span>
              ))}
              <span className="text-xs text-base-content/60">
                {tags.length}/{MAX_TAGS} tags, separated by commas
              </span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <span className={labelClass}>Short description</span>
            <input
              className="input w-full"
              maxLength={160}
              placeholder="One line that appears on the product card"
              value={shortDescription}
              onChange={(event) => setShortDescription(event.target.value)}
            />
            <p className="mt-1 text-right text-xs text-base-content/60">
              {shortDescription.length}/160
            </p>
          </div>

          <div className="sm:col-span-2">
            <span className={labelClass}>Full description</span>
            <textarea
              className="textarea h-40 w-full"
              maxLength={5000}
              placeholder="What is included, who it is for, how to use it, and the license."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <p className="mt-1 text-right text-xs text-base-content/60">
              {description.length}/5000
            </p>
          </div>
        </div>
      </Section>

      <Section
        title="Images"
        description="The thumbnail is shown on cards. Previews are shown on the product page."
      >
        <ImageField
          label="Thumbnail"
          value={thumbnail}
          onChange={setThumbnail}
          onUploadingChange={setThumbUploading}
        />
        <div className="space-y-2">
          <span className={labelClass}>
            Preview images (1 to {MAX_PREVIEWS})
          </span>
          <PreviewImagesField
            value={previews}
            onChange={setPreviews}
            onUploadingChange={setPreviewUploading}
          />
        </div>
      </Section>

      <Section
        title="Product file"
        description="The file buyers download after paying. It never becomes public."
      >
        <ProductFileField
          value={file}
          onChange={setFile}
          onUploadingChange={setFileUploading}
        />
      </Section>

      <Section title="Pricing">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className={labelClass}>Regular price (USD)</span>
            <input
              type="number"
              step="0.01"
              min={MIN_PRICE}
              className="input w-full"
              placeholder="29.00"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </div>
          <div>
            <span className={labelClass}>Discount price (optional)</span>
            <input
              type="number"
              step="0.01"
              min={MIN_PRICE}
              className="input w-full"
              placeholder="19.00"
              value={discountPrice}
              onChange={(event) => setDiscountPrice(event.target.value)}
            />
          </div>
        </div>
        {Number.isFinite(priceNumber) && priceNumber > 0 && (
          <p className="text-sm text-base-content/70">
            Buyers will pay{" "}
            <span className="font-bold text-base-content">
              {formatPrice(
                discountNumber !== null &&
                  Number.isFinite(discountNumber) &&
                  discountNumber < priceNumber
                  ? discountNumber
                  : priceNumber,
              )}
            </span>
            . You keep 90% of each sale and the platform keeps 10%.
          </p>
        )}
      </Section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={BACK_HREF} className="btn btn-ghost">
          Cancel
        </Link>
        <button
          type="submit"
          className="btn btn-primary sm:min-w-52"
          disabled={saving || uploading}
        >
          {saving ? (
            <span className="loading loading-spinner loading-sm" />
          ) : uploading ? (
            "Uploading..."
          ) : editing ? (
            "Save changes"
          ) : (
            "Submit for approval"
          )}
        </button>
      </div>
    </form>
  );
}
