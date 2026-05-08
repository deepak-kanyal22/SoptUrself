/**
 * Save data to localStorage with a TTL-based expiry.
 */
export function saveWithExpiry(key, data, ttlMs) {
  localStorage.setItem(
    key,
    JSON.stringify({ data, expiry: Date.now() + ttlMs })
  );
}

/**
 * Retrieve data from localStorage, returning null if missing or expired.
 */
export function getWithExpiry(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    const { data, expiry } = JSON.parse(raw);
    return Date.now() < expiry ? data : null;
  } catch {
    return null;
  }
}

/**
 * Clear all OrbitWatch cache keys from localStorage.
 */
export function clearCache(...keys) {
  keys.forEach(k => localStorage.removeItem(k));
}
