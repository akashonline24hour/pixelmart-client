"use client";

import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { toRole } from "@/lib/roles";
import { isHttpsUrl } from "@/lib/validators";
import ImageField from "@/components/ui/ImageField";
import StatusBadge from "@/components/ui/StatusBadge";

const PHONE_PATTERN = /^[+\d][\d\s\-()]{5,19}$/;

const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70";

type ProfileUser = {
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  bio?: string | null;
  role?: string | null;
  status?: string | null;
};

function Fields({ user }: { user: ProfileUser }) {
  const [name, setName] = useState(user.name);
  const [image, setImage] = useState(user.image ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  function validate(): string | null {
    if (name.trim().length < 2 || name.trim().length > 60)
      return "Name must be 2 to 60 characters";
    if (image.trim() && !isHttpsUrl(image.trim()))
      return "The photo link must start with https://";
    if (phone.trim() && !PHONE_PATTERN.test(phone.trim()))
      return "Enter a valid phone number";
    if (bio.length > 300) return "Bio can be at most 300 characters";
    if (uploading) return "Please wait for the photo to finish uploading";
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }

    setSaving(true);
    // Only these four fields are sent. The server never lets a profile update change the role.
    const { error } = await authClient.updateUser({
      name: name.trim(),
      image: image.trim() || null,
      phone: phone.trim(),
      bio: bio.trim(),
    });
    setSaving(false);

    if (error) {
      toast.error(error.message || "Could not update your profile");
      return;
    }
    toast.success("Profile updated successfully");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <ImageField
        label="Profile photo"
        shape="round"
        value={image}
        onChange={setImage}
        onUploadingChange={setUploading}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className={labelClass}>Full name</span>
          <input
            className="input w-full"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <span className={labelClass}>Email address</span>
          <input
            className="input w-full"
            value={user.email}
            readOnly
            disabled
          />
        </div>
        <div>
          <span className={labelClass}>Phone</span>
          <input
            type="tel"
            className="input w-full"
            placeholder="+880 1700-000000"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
        <div className="flex items-end gap-3">
          <div>
            <span className={labelClass}>Role</span>
            <span className="badge badge-outline capitalize">
              {toRole(user.role)}
            </span>
          </div>
          <div>
            <span className={labelClass}>Account status</span>
            <StatusBadge status={user.status ?? "active"} />
          </div>
        </div>
      </div>

      <div>
        <span className={labelClass}>Bio</span>
        <textarea
          className="textarea h-28 w-full"
          maxLength={300}
          placeholder="A few words about you"
          value={bio}
          onChange={(event) => setBio(event.target.value)}
        />
        <p className="mt-1 text-right text-xs text-base-content/60">
          {bio.length}/300
        </p>
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={saving || uploading}
      >
        {saving ? (
          <span className="loading loading-spinner loading-sm" />
        ) : (
          "Save changes"
        )}
      </button>
    </form>
  );
}

export default function ProfileForm() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <div className="skeleton h-96 w-full" />;
  if (!session) return null;

  // key restarts the form if the account changes
  return (
    <div className="max-w-3xl rounded-box border border-base-300 bg-base-100 p-6">
      <Fields key={session.user.id} user={session.user} />
    </div>
  );
}
