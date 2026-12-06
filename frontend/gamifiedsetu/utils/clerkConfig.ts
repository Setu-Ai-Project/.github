import { parsePublishableKey } from "@clerk/shared/keys";

export function isValidClerkPublishableKey(key?: string): boolean {
  if (!key) return false;
  try {
    return Boolean(parsePublishableKey(key.trim()));
  } catch {
    return false;
  }
}

export function hasValidClerkEnv(): boolean {
  return isValidClerkPublishableKey(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  );
}
