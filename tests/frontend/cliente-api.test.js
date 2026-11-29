// @vitest-environment jsdom
import { afterEach, beforeEach, it, expect, vi } from "vitest";
import { api, TOKEN_KEY } from "../../src/api.js";
beforeEach(() => sessionStorage.clear());
afterEach(() => vi.unstubAllGlobals());
it("adjunta el token Bearer a las solicitudes", async () => {
  sessionStorage.setItem(TOKEN_KEY, "TOKEN");
  const fetch = vi
    .fn()
    .mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
  vi.stubGlobal("fetch", fetch);
  await api("/api/usuarios");
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer TOKEN");
});
it("elimina la sesión y avisa al recibir 401", async () => {
  sessionStorage.setItem(TOKEN_KEY, "TOKEN");
  const expired = vi.fn();
  window.addEventListener("eyb-session-expired", expired);
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ mensaje: "Token inválido" }),
      }),
  );
  await expect(api("/api/auth/me")).rejects.toThrow("Token inválido");
  expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
  expect(expired).toHaveBeenCalledTimes(1);
  window.removeEventListener("eyb-session-expired", expired);
});
