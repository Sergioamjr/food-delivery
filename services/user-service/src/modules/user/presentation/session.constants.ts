export const SESSION_COOKIE_NAME = "session_token";

// httpOnly so client-side JS (and any XSS payload) can never read the token —
// safer than localStorage for a value that only needs to round-trip to the
// server. sameSite=lax keeps it off cross-site requests; secure is enabled
// outside local dev since LocalStack/dev runs over plain HTTP.
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 1000 * 60 * 60 * 24 * 365,
};
