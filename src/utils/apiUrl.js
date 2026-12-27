export function getRuntimeHostOrigin(port) {
  if (typeof window !== "undefined") {
    const protocol = window.location.protocol === "https:" ? "https:" : "http:";
    return `${protocol}//${window.location.hostname}:${port}`;
  }
  return `http://localhost:${port}`;
}

export function getApiUrl() {
  return process.env.NEXT_PUBLIC_API_URL || `${getRuntimeHostOrigin(5000)}/api`;
}

export function getBackendOrigin() {
  return (
    process.env.NEXT_PUBLIC_SOCKET_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    getRuntimeHostOrigin(5000)
  ).replace(/\/api\/?$/, "");
}
