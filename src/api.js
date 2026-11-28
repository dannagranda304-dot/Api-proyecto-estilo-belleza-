export const TOKEN_KEY = "eyb_token";

export async function api(path, options = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(
      "No se pudo conectar con la API. Comprueba que el backend esté encendido en el puerto 3000.",
    );
  }
  if (!response.ok) {
    if (response.status === 401 && token) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("eyb-session-expired"));
    }
    throw new Error(data.mensaje ?? "No se pudo completar la solicitud.");
  }
  return data;
}
