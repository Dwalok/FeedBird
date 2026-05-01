import { createHash, scryptSync, timingSafeEqual } from "node:crypto";

function safeEquals(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifyPassword(password: string, storedHash: string) {
  if (storedHash.startsWith("plain:")) {
    return safeEquals(password, storedHash.slice(6));
  }

  if (storedHash.startsWith("sha256:")) {
    const candidate = createHash("sha256").update(password).digest("hex");
    return safeEquals(candidate, storedHash.slice(7));
  }

  if (storedHash.startsWith("scrypt$")) {
    const [, salt, expected] = storedHash.split("$");

    if (!salt || !expected) {
      return false;
    }

    const candidate = scryptSync(password, salt, 64).toString("hex");
    return safeEquals(candidate, expected);
  }

  return false;
}
