import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bass Lab — バッキングに合わせて自由に弾く",
  description:
    "4弦ベース用のスケール練習アプリ。バッキングトラックに合わせて、フレットボード上のスケールを見ながら自由に弾く。Built for bassists.",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-radial-gold antialiased">{children}</body>
    </html>
  );
}
