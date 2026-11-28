export const metadata = {
  title: "Estilo y Belleza · API",
  description:
    "Servicios de registro, autenticación y usuarios de Estilo y Belleza",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
