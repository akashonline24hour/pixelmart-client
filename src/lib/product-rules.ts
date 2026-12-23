// These mirror the server's rules. The server checks them again.
export const MIN_PRICE = 0.5;
export const MAX_PRICE = 10000;
export const MAX_TAGS = 8;
export const MAX_PREVIEWS = 5;

// "UI, kit , ui" becomes ["ui", "kit"]
export function parseTags(text: string): string[] {
  return [
    ...new Set(
      text
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}
