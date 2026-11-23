import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { cn } from "@/components/ui/cn";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000",
  ),
  applicationName: "Fachwortschatz",
  title: {
    default: "Fachwortschatz — Base de Conhecimento Técnico Interconectada",
    template: "%s — Fachwortschatz",
  },
  description:
    "Plataforma open-source de conhecimento técnico interconectado para engenharia, gráficos 3D, algoritmos, física, shaders e arquitetura: Problema → Conceito → Técnica → Implementação → Instrução para IA.",
  keywords: [
    "fachwortschatz",
    "base de conhecimento técnico",
    "computação gráfica",
    "algoritmos",
    "three.js",
    "shaders",
    "geometria computacional",
    "grafo de conhecimento",
    "prompt builder",
  ],
  authors: [{ name: "Fachwortschatz Open Source" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Fachwortschatz",
    title: "Fachwortschatz — Base de Conhecimento Técnico Interconectada",
    description:
      "Do problema ao conceito técnico exato, implementação e instrução estruturada para IA.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#090A0D",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={cn("dark", geist.variable, jetbrainsMono.variable)}
      suppressHydrationWarning
    >
      <body className="bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
