import jwt from "jsonwebtoken";

// Secret used to sign and verify JWTs.
const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT_SECRET is missing");
}

export function signToken(payload) {
  // Short token lifetime for simple session auth.
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export function verifyToken(token) {
  // Throws if the token is invalid or expired.
  return jwt.verify(token, secret);
}
