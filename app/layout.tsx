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

export const metadata: Metadata = {
  title: "SAVES · Sistema Anónimo de Voto Electrónico Seguro",
  description:
    "Sistema de voto electrónico anónimo, verificable y seguro mediante criptografía de clave pública y blockchain. Compatible con DNIe y certificados FNMT.",
  keywords: ["voto electrónico", "blockchain", "DNIe", "criptografía", "anonimato", "democracia digital"],
  openGraph: {
    title: "SAVES · Voto Electrónico Seguro",
    description: "Sistema de voto anónimo verificable en blockchain mediante certificado digital",
    type: "website",
  },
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
