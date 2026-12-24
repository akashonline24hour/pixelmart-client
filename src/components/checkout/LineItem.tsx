import Link from "next/link";
import type { ReactNode } from "react";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/types/cart";

export default function LineItem({
  item,
  action,
}: {
  item: CartItem;
  action?: ReactNode;
}) {
  const discounted =
    item.discountPrice !== null && item.discountPrice < item.price;

  return (
    <div className="flex gap-4 rounded-box border border-base-300 bg-base-100 p-4">
      <Link
        href={`/products/${item.productId}`}
        className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-base-300 sm:h-24 sm:w-32"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.thumbnail} alt="" className="h-full w-full object-cover" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={`/products/${item.productId}`}
          className="line-clamp-2 font-bold leading-snug hover:text-primary"
        >
          {item.name}
        </Link>
        <p className="truncate text-xs text-base-content/60">
          {item.category} · by {item.sellerName}
        </p>
        <span className="badge badge-outline badge-sm w-fit">{item.fileType}</span>
      </div>

      <div className="flex shrink-0 flex-col items-end justify-between gap-2">
        <p className="text-right font-extrabold">
          {formatPrice(item.finalPrice)}
          {discounted && (
            <span className="block text-xs font-normal text-base-content/50 line-through">
              {formatPrice(item.price)}
            </span>
          )}
        </p>
        {action}
      </div>
    </div>
  );
}