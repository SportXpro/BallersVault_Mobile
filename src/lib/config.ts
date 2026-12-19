/** Public configuration, inlined at build time from EXPO_PUBLIC_* variables. */
const trimSlash = (s: string) => (s.endsWith("/") ? s.slice(0, -1) : s);

export const API_URL = trimSlash(process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080");
export const WEB_URL = trimSlash(process.env.EXPO_PUBLIC_WEB_URL ?? "http://localhost:3000");
