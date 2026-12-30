import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ready-or-not-ashy.vercel.app"),
  title: { default: "Ready or Not: job practice for graduates in Zambia", template: "%s | Ready or Not" },
  description:
    "Pick a graduate job, get your documents ready, and practice the tests and interviews in 15 minutes a day. Free, and no account needed to start.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
