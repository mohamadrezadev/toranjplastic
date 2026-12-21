const LOCAL_ORIGIN = "https://local.invalid";
const ENCODED_CONTROL_OR_BACKSLASH = /%(?:0[0-9a-f]|1[0-9a-f]|7f|5c)/i;
const ENCODED_PATH_TRICK = /%(?:2e|2f)/i;

function hasControlOrBackslash(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 0x1f || code === 0x7f || code === 0x5c) {
      return true;
    }
  }
  return false;
}

function hasDotSegment(path: string): boolean {
  return path.split("/").some((segment) => segment === "." || segment === "..");
}

function matchesAllowedPrefix(pathname: string, prefixes: readonly string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function normalizeAllowedNext(next: string, allowedPrefixes: readonly string[]): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//")) return "";
  if (hasControlOrBackslash(next) || ENCODED_CONTROL_OR_BACKSLASH.test(next)) return "";

  const rawPath = next.split(/[?#]/, 1)[0] ?? "";
  if (ENCODED_PATH_TRICK.test(rawPath) || hasDotSegment(rawPath)) return "";

  let parsed: URL;
  try {
    parsed = new URL(next, LOCAL_ORIGIN);
  } catch {
    return "";
  }

  if (parsed.origin !== LOCAL_ORIGIN || parsed.username !== "" || parsed.password !== "") {
    return "";
  }

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(parsed.pathname);
  } catch {
    return "";
  }

  if (hasControlOrBackslash(decodedPath) || hasDotSegment(decodedPath)) return "";
  if (!matchesAllowedPrefix(parsed.pathname, allowedPrefixes)) return "";

  const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
  if (hasControlOrBackslash(normalized)) return "";
  return normalized;
}

export function safeCustomerNext(next = ""): string {
  return normalizeAllowedNext(next, ["/account", "/inquiry"]);
}

export function loginDestination(next: string, isStaff: boolean): string {
  const fallback = isStaff ? "/admin" : "/account";
  if (isStaff) {
    return normalizeAllowedNext(next, ["/admin"]) || fallback;
  }
  return safeCustomerNext(next) || fallback;
}
