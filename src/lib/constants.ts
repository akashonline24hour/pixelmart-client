export const SITE_NAME = "PixelMart";
export const SITE_TAGLINE = "Discover, buy and sell digital creative assets.";

// Exactly three roles. Everyone starts as a buyer.
export const ROLES = ["buyer", "seller", "admin"] as const;
export type Role = (typeof ROLES)[number];

// Where each role lands after logging in
export const DASHBOARD_HOME: Record<Role, string> = {
  buyer: "/dashboard/buyer",
  seller: "/dashboard/seller",
  admin: "/dashboard/admin",
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-a-seller" },
] as const;

export const FOOTER_LINKS = {
  quick: [
    { label: "Home", href: "/" },
    { label: "Explore Products", href: "/explore" },
    { label: "AI Product Finder", href: "/ai-assistant" },
    { label: "Become a Seller", href: "/become-a-seller" },
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
  ],
} as const;

// Placeholder contact details. Replace them with real ones.
export const CONTACT = {
  email: "support@pixelmart.com",
  phone: "+880 1700-000000",
  address: "Dhaka, Bangladesh",
} as const;

// Replace the X address with your own profile, or remove that entry.
export const SOCIAL_LINKS = {
  x: "https://x.com/",
  github: "https://github.com/akashonline24hour",
  linkedin: "https://www.linkedin.com/in/akash-chandra-paul-24-online",
} as const;

// After login, /dashboard sends each role to its own dashboard
export const AFTER_LOGIN_PATH = "/dashboard";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

// File types buyers can filter by (the server allows the same list)
export const FILE_TYPES = [
  "ZIP",
  "PDF",
  "PSD",
  "AI",
  "FIG",
  "SVG",
  "PNG",
  "JPG",
  "EPUB",
  "MP4",
  "MP3",
  "TTF",
  "OTF",
] as const;

// Experience levels for sellers. Buyers can filter by these levels.
export const EXPERIENCE_LEVELS = [
  "Just starting",
  "1 to 3 years",
  "More than 3 years",
] as const;
