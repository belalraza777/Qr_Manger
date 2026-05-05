// Normalize email for consistent storage and lookups.
export function normalizeEmail(email) {
  return String(email).toLowerCase().trim();
}

// Validate credentials used by both login and signup.
export function validateCredentials({ email, password }) {
  if (typeof email !== "string" || email.trim() === "") {
    return { ok: false, message: "Email is required." };
  }

  if (typeof password !== "string" || password.trim() === "") {
    return { ok: false, message: "Password is required." };
  }

  return { ok: true };
}
