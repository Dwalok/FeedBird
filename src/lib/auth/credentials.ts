import { env } from "@/lib/env";
import { verifyPassword } from "@/lib/auth/password";

export function validateCredentials(username: string, password: string) {
  const normalizedUsername = username.trim();
  const expectedUsername = env.appUsername.trim();
  const storedHash = env.appPasswordHash.trim();

  return normalizedUsername === expectedUsername && verifyPassword(password, storedHash);
}
