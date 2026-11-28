export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui", padding: 40 }}>
      <h1>Estilo y Belleza · API</h1>
      <p>Backend con Next.js, MySQL, bcrypt y JWT.</p>
      <ul>
        <li>GET y POST /api/health</li>
        <li>GET /api/db-test</li>
        <li>POST /api/auth/register</li>
        <li>POST /api/auth/login</li>
        <li>GET /api/auth/me · requiere token</li>
        <li>GET /api/usuarios · requiere token</li>
        <li>GET, PUT y DELETE /api/usuarios/:id · requiere token</li>
      </ul>
      <p>
        Abre el frontend de Estilo y Belleza en la dirección que muestre Vite.
      </p>
    </main>
  );
}
