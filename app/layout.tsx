import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const BASE_URL = "https://github.com/manalejandro/saves";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "SAVES · Sistema Anónimo de Voto Electrónico Seguro",
    template: "%s · SAVES",
  },
  description:
    "Sistema de voto electrónico anónimo, verificable y seguro mediante criptografía de clave pública y blockchain. Compatible con DNIe y certificados FNMT.",
  keywords: [
    "voto electrónico",
    "blockchain",
    "DNIe",
    "FNMT",
    "criptografía",
    "anonimato",
    "democracia digital",
    "voto anónimo",
    "certificado digital",
    "ECDSA",
    "SHA-256",
    "Merkle",
  ],
  authors: [{ name: "manalejandro", url: "https://github.com/manalejandro" }],
  creator: "manalejandro",
  publisher: "SAVES",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: BASE_URL,
    siteName: "SAVES",
    title: "SAVES · Voto Electrónico Seguro y Anónimo",
    description:
      "Sistema de voto anónimo y verificable en blockchain mediante certificado digital (DNIe/FNMT). Cada voto es criptográficamente verificable sin revelar identidad.",
    images: [
      {
        url: "/logo.svg",
        width: 512,
        height: 512,
        alt: "Logo SAVES - Sistema Anónimo de Voto Electrónico Seguro",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "SAVES · Voto Electrónico Seguro y Anónimo",
    description:
      "Vota de forma anónima y verifica tu voto en la blockchain. Compatible con DNIe y certificados FNMT.",
    images: ["/logo.svg"],
  },
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
    ],
    apple: "/logo.svg",
    shortcut: "/logo.svg",
  },
  manifest: "/manifest.json",
  category: "government",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#050510] text-white">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
