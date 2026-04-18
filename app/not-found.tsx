import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          background: "#fbf9f4",
          color: "#1a1c20",
        }}
      >
        <div style={{ maxWidth: 480, textAlign: "center" }}>
          <p
            style={{
              fontSize: 12,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#6b7280",
            }}
          >
            404
          </p>
          <h1
            style={{
              fontFamily: "Georgia, serif",
              fontSize: 36,
              margin: "12px 0 8px",
            }}
          >
            Page not found
          </h1>
          <p style={{ color: "#6b7280", marginBottom: 24 }}>
            The page you’re looking for doesn’t exist.
          </p>
          <Link
            href="/el"
            style={{
              display: "inline-block",
              padding: "10px 18px",
              borderRadius: 8,
              background: "#0b6b56",
              color: "#fff",
              textDecoration: "none",
            }}
          >
            Go home
          </Link>
        </div>
      </body>
    </html>
  );
}
