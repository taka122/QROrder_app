import "@testing-library/jest-dom";

if (typeof crypto !== "undefined" && !("randomUUID" in crypto)) {
  // Minimal polyfill for environments without crypto.randomUUID (e.g., older Node.js)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (crypto as any).randomUUID = () => Math.random().toString(36).slice(2);
}
