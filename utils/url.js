export function normalizeCredentialUrl(value) {
  const trimmed = value.trim();

  try {
    const parsed = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    );

    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Only HTTP and HTTPS URLs are allowed.");
    }

    return parsed.toString().replace(/\/$/, "");
  } catch {
    throw new Error("A valid HTTP/HTTPS URL is required.");
  }
}
