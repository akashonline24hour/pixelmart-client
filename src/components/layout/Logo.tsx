export default function Logo({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  // The fourth square uses the text color, so the logo works on light and dark backgrounds
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="PixelMart logo"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="13"
        height="13"
        rx="3"
        className="fill-primary"
      />
      <rect
        x="17"
        y="2"
        width="13"
        height="13"
        rx="3"
        className="fill-accent"
      />
      <rect
        x="2"
        y="17"
        width="13"
        height="13"
        rx="3"
        className="fill-secondary"
      />
      <rect
        x="17"
        y="17"
        width="13"
        height="13"
        rx="3"
        className="fill-current"
      />
    </svg>
  );
}
