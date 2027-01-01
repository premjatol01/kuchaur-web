export function getRuntimeHostOrigin(port) {
  if (typeof window !== "undefined") {
    const protocol = window.location.protocol === "https:" ? "https:" : "http:";
    // spice.localhost and localhost are the same computer
    const host = window.location.hostname.replace(/^.+\.localhost$/, "localhost");
    return `${protocol}//${host}:${port}`;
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
