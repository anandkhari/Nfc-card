// lib/utils.js
export function slugify(name) {
  if (!name) return Math.random().toString(36).slice(2, 8);
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")   // remove invalid chars
    .replace(/\s+/g, "-")           // convert spaces to -
    .replace(/-+/g, "-")            // collapse dashes
    .slice(0, 40);                  // optional length limit
}

// minimal list of reserved root paths
export const RESERVED_SLUGS = new Set([
  "api", "_next", "static", "admin", "create", "login", "signup"
]);
