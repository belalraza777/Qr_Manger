// Normalize email for consistent storage and lookups.
export function normalizeEmail(email) {
  return String(email).toLowerCase().trim();
}

// Normalize names for consistent storage and display.
export function normalizeName(name) {
  return String(name).trim();
}

// Validate credentials used by login.
export function validateLoginCredentials({ email, password }) {
  if (typeof email !== "string" || email.trim() === "") {
    return { ok: false, message: "Email is required." };
  }

  if (typeof password !== "string" || password.trim() === "") {
    return { ok: false, message: "Password is required." };
  }

  return { ok: true };
}

// Validate the signup payload.
export function validateSignupCredentials({ name, email, password }) {
  if (typeof name !== "string" || name.trim() === "") {
    return { ok: false, message: "Name is required." };
  }

  return validateLoginCredentials({ email, password });
}
