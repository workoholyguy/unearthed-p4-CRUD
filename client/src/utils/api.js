const rawBaseUrl = import.meta.env.VITE_API_URL ?? "";
const normalizedBaseUrl = rawBaseUrl.replace(/\/+$/, "");

const resolvePath = (path = "") => {
  if (!path) {
    return normalizedBaseUrl || "/";
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBaseUrl}${normalizedPath}`;
};

export const apiFetch = (path, options) => fetch(resolvePath(path), options);

export const apiUrl = resolvePath;
