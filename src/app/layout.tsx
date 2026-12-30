import type { Metadata } from "next";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ready or Not — From graduate to career-ready professional",
  description:
    "Zambia's end-to-end Graduate Career Readiness Platform featuring 14 employer recruitment simulations, 7 discipline-tailored journeys, and a visual concept learning lab.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#FAF9F6] font-sans text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
