import Link from "next/link";
export default function NotFound() {
  return (
    <div className="center-msg">
      <div style={{ fontSize: 64 }}>🌫️</div>
      <h1>این‌جا روی نقشه نیست</h1>
      <p>مسیر را گم کردی. از نقشه دوباره شروع کن.</p>
      <Link className="btn primary" href="/map">برگرد به نقشه</Link>
    </div>
  );
}
