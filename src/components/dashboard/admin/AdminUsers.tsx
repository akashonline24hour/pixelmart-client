"use client";

import { useEffect, useState } from "react";
import { Ban, Check, Eye, Search, SearchX, UserCog, X } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { ROLES, type Role } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { useApiData } from "@/hooks/useApiData";
import type { AdminUserRow, UserDetails } from "@/types/admin";
import type { Paged } from "@/types/product";
import ErrorCard from "@/components/dashboard/ErrorCard";
import Pagination from "@/components/dashboard/Pagination";
import UserAvatar from "@/components/layout/UserAvatar";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";

const PAGE_SIZE = 10;

const ROLE_TABS = [
  { value: "", label: "All" },
  { value: "buyer", label: "Buyers" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
];

interface Handlers {
  onView: (row: AdminUserRow) => void;
  onRole: (row: AdminUserRow) => void;
  onStatus: (row: AdminUserRow) => void;
}

function RowActions({
  row,
  isSelf,
  handlers,
}: {
  row: AdminUserRow;
  isSelf: boolean;
  handlers: Handlers;
}) {
  return (
    <div className="flex justify-end gap-1">
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-square"
        title="View details"
        aria-label={`View ${row.name}`}
        onClick={() => handlers.onView(row)}
      >
        <Eye size={16} />
      </button>
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-square"
        title={isSelf ? "You cannot change your own role here" : "Change role"}
        aria-label={`Change role of ${row.name}`}
        disabled={isSelf}
        onClick={() => handlers.onRole(row)}
      >
        <UserCog size={16} />
      </button>
      <button
        type="button"
        className={`btn btn-ghost btn-sm btn-square ${row.status === "blocked" ? "text-success" : "text-error"}`}
        title={
          isSelf
            ? "You cannot block yourself"
            : row.status === "blocked"
              ? "Unblock"
              : "Block"
        }
        aria-label={`${row.status === "blocked" ? "Unblock" : "Block"} ${row.name}`}
        disabled={isSelf}
        onClick={() => handlers.onStatus(row)}
      >
        {row.status === "blocked" ? <Check size={16} /> : <Ban size={16} />}
      </button>
    </div>
  );
}

function UserDetailsModal({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const { data, error } = useApiData<UserDetails>(`/admin/users/${id}`);

  return (
    <Modal title="User details" onClose={onClose} wide>
      {error ? (
        <p className="text-sm text-error">{error}</p>
      ) : !data ? (
        <div className="skeleton h-64 w-full" />
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <UserAvatar
              name={data.user.name}
              image={data.user.image}
              size={64}
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-extrabold">
                {data.user.name}
              </p>
              <p className="truncate text-sm text-base-content/60">
                {data.user.email}
              </p>
              <div className="mt-1 flex gap-2">
                <span className="badge badge-outline badge-sm capitalize">
                  {data.user.role}
                </span>
                <StatusBadge status={data.user.status} />
              </div>
            </div>
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Phone
              </dt>
              <dd className="font-semibold">
                {data.user.phone || "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Registered
              </dt>
              <dd className="font-semibold">
                {formatDate(data.user.createdAt)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Bio
              </dt>
              <dd className="font-semibold">
                {data.user.bio || "Not provided"}
              </dd>
            </div>
            {data.user.application && (
              <div className="sm:col-span-2">
                <dt className="text-xs uppercase tracking-wider text-base-content/60">
                  Seller application
                </dt>
                <dd className="flex items-center gap-2 font-semibold">
                  {data.user.application.storeName}
                  <StatusBadge status={data.user.application.status} />
                </dd>
              </div>
            )}
          </dl>

          <div className="grid gap-3 rounded-box bg-base-200 p-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-base-content/60">
                Paid orders
              </p>
              <p className="text-lg font-extrabold">{data.stats.orders}</p>
              <p className="text-xs text-base-content/60">
                {formatPrice(data.stats.spent)} spent
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-base-content/60">
                Products
              </p>
              <p className="text-lg font-extrabold">{data.stats.products}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-base-content/60">
                Sales
              </p>
              <p className="text-lg font-extrabold">{data.stats.sales}</p>
              <p className="text-xs text-base-content/60">
                {formatPrice(data.stats.earnings)} earned
              </p>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

function RoleModal({
  row,
  loading,
  onSave,
  onClose,
}: {
  row: AdminUserRow;
  loading: boolean;
  onSave: (role: Role) => void;
  onClose: () => void;
}) {
  const [role, setRole] = useState<Role>(row.role);

  return (
    <Modal title={`Change role: ${row.name}`} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-base-content/70">
          The new role applies immediately. The only active admin cannot be
          demoted.
        </p>
        <select
          className="select w-full"
          value={role}
          onChange={(event) => setRole(event.target.value as Role)}
          aria-label="Role"
        >
          {ROLES.map((item) => (
            <option key={item} value={item}>
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </option>
          ))}
        </select>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading || role === row.role}
            onClick={() => onSave(role)}
          >
            {loading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              "Change role"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default function AdminUsers() {
  const { data: session } = authClient.useSession();
  const myId = session?.user.id;

  const [page, setPage] = useState(1);
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const [viewing, setViewing] = useState<AdminUserRow | null>(null);
  const [roleTarget, setRoleTarget] = useState<AdminUserRow | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminUserRow | null>(null);
  const [acting, setActing] = useState(false);

  // Search after the admin stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = search.trim();
      if (next === query) return;
      setQuery(next);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, query]);

  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (role) params.set("role", role);
  if (status) params.set("status", status);
  if (query) params.set("q", query);

  const { data, error, fetching, reload } = useApiData<Paged<AdminUserRow>>(
    `/admin/users?${params.toString()}`,
  );

  async function saveRole(newRole: Role) {
    if (!roleTarget) return;
    setActing(true);
    try {
      const result = await apiFetch<{ message: string }>(
        `/admin/users/${roleTarget.id}/role`,
        { method: "PATCH", body: { role: newRole } },
      );
      toast.success(result.message);
      setRoleTarget(null);
      reload();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not change the role",
      );
    } finally {
      setActing(false);
    }
  }

  async function saveStatus() {
    if (!statusTarget) return;
    setActing(true);
    try {
      const result = await apiFetch<{ message: string }>(
        `/admin/users/${statusTarget.id}/status`,
        {
          method: "PATCH",
          body: {
            status: statusTarget.status === "blocked" ? "active" : "blocked",
          },
        },
      );
      toast.success(result.message);
      setStatusTarget(null);
      reload();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not change the status",
      );
    } finally {
      setActing(false);
    }
  }

  if (error && !data) {
    return (
      <ErrorCard
        title="Could not load the users"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-12 w-full" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="skeleton h-16 w-full" />
        ))}
      </div>
    );
  }

  const handlers: Handlers = {
    onView: setViewing,
    onRole: setRoleTarget,
    onStatus: setStatusTarget,
  };
  const from = (data.page - 1) * data.limit + 1;
  const to = (data.page - 1) * data.limit + data.items.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="input w-full sm:max-w-sm">
          <Search size={16} className="opacity-50" />
          <input
            type="search"
            className="grow"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button
              type="button"
              className="btn btn-ghost btn-xs btn-circle"
              aria-label="Clear search"
              onClick={() => setSearch("")}
            >
              <X size={14} />
            </button>
          )}
        </label>
        <select
          className="select w-full sm:w-44"
          value={status}
          aria-label="Filter by account status"
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={role === tab.value}
            onClick={() => {
              setRole(tab.value);
              setPage(1);
            }}
            className={`btn btn-sm shrink-0 rounded-full ${
              role === tab.value
                ? "btn-primary"
                : "btn-ghost border border-base-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {data.items.length === 0 ? (
        <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
          <div className="card-body items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-base-200 text-base-content/60">
              <SearchX size={28} />
            </span>
            <h2 className="text-lg font-bold">No users found</h2>
            <p className="text-sm text-base-content/70">
              Try a different search or filter.
            </p>
          </div>
        </div>
      ) : (
        <div
          className={
            fetching ? "opacity-60 transition-opacity" : "transition-opacity"
          }
        >
          <p className="mb-3 text-sm text-base-content/60">
            Showing {from} to {to} of {data.total}
          </p>

          <div className="hidden overflow-x-auto rounded-box border border-base-300 bg-base-100 md:block">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Registered</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <UserAvatar name={row.name} image={row.image} />
                        <p className="max-w-40 truncate font-semibold">
                          {row.name}
                          {row.id === myId && (
                            <span className="ml-2 text-xs font-normal text-base-content/50">
                              (you)
                            </span>
                          )}
                        </p>
                      </div>
                    </td>
                    <td className="max-w-52 truncate text-sm">{row.email}</td>
                    <td>
                      <span className="badge badge-outline badge-sm capitalize">
                        {row.role}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="whitespace-nowrap text-sm">
                      {formatDate(row.createdAt)}
                    </td>
                    <td>
                      <RowActions
                        row={row}
                        isSelf={row.id === myId}
                        handlers={handlers}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {data.items.map((row) => (
              <article
                key={row.id}
                className="card border border-base-300 bg-base-100"
              >
                <div className="card-body gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={row.name} image={row.image} size={44} />
                    <div className="min-w-0">
                      <p className="truncate font-bold">{row.name}</p>
                      <p className="truncate text-xs text-base-content/60">
                        {row.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge badge-outline badge-sm capitalize">
                      {row.role}
                    </span>
                    <StatusBadge status={row.status} />
                    <span className="ml-auto text-xs text-base-content/60">
                      {formatDate(row.createdAt)}
                    </span>
                  </div>
                  <div className="border-t border-base-300 pt-3">
                    <RowActions
                      row={row}
                      isSelf={row.id === myId}
                      handlers={handlers}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onChange={setPage}
      />

      {viewing && (
        <UserDetailsModal id={viewing.id} onClose={() => setViewing(null)} />
      )}

      {roleTarget && (
        <RoleModal
          key={roleTarget.id}
          row={roleTarget}
          loading={acting}
          onSave={saveRole}
          onClose={() => setRoleTarget(null)}
        />
      )}

      <ConfirmDialog
        open={statusTarget !== null}
        title={
          statusTarget?.status === "blocked"
            ? "Unblock this user?"
            : "Block this user?"
        }
        message={
          statusTarget?.status === "blocked"
            ? `${statusTarget?.name ?? ""} will be able to use PixelMart again.`
            : `${statusTarget?.name ?? ""} will lose access to buying, selling, uploading and every dashboard until you unblock them.`
        }
        confirmLabel={statusTarget?.status === "blocked" ? "Unblock" : "Block"}
        tone={statusTarget?.status === "blocked" ? "primary" : "danger"}
        loading={acting}
        onConfirm={saveStatus}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  );
}
