import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { cn } from "@/components/ui/cn";
import { I18nProvider } from "@/i18n/provider";
import { getServerLocale } from "@/i18n/server";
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

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const isEn = locale === "en";

  const title = isEn
    ? "Fachwortschatz — Interconnected Technical Knowledge Base"
    : "Fachwortschatz — Base de Conhecimento Técnico Interconectada";

  const description = isEn
    ? "Open-source interconnected technical knowledge base for software engineering, 3D graphics, algorithms, physics, shaders, and architecture: Problem → Concept → Technique → Implementation → AI Instruction."
    : "Plataforma open-source de conhecimento técnico interconectado para engenharia, gráficos 3D, algoritmos, física, shaders e arquitetura: Problema → Conceito → Técnica → Implementação → Instrução para IA.";

  const ogDescription = isEn
    ? "From concrete engineering problems to exact technical concepts, implementations, and structured AI instructions."
    : "Do problema ao conceito técnico exato, implementação e instrução estruturada para IA.";

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000",
    ),
    applicationName: "Fachwortschatz",
    title: {
      default: title,
      template: "%s — Fachwortschatz",
    },
    description,
    keywords: [
      "fachwortschatz",
      "technical knowledge base",
      "base de conhecimento técnico",
      "computer graphics",
      "computação gráfica",
      "algorithms",
      "three.js",
      "shaders",
      "computational geometry",
      "knowledge graph",
      "prompt builder",
    ],
    authors: [{ name: "Fachwortschatz Open Source" }],
    openGraph: {
      type: "website",
      locale: isEn ? "en_US" : "pt_BR",
      siteName: "Fachwortschatz",
      title,
      description: ogDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#090A0D",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const locale = await getServerLocale();

  return (
    <html
      lang={locale === "en" ? "en" : "pt-BR"}
      className={cn("dark", geist.variable, jetbrainsMono.variable)}
      suppressHydrationWarning
    >
      <body className="bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans antialiased">
        <I18nProvider initialLocale={locale}>
          <AppShell>{children}</AppShell>
        </I18nProvider>
      </body>
    </html>
  );
}
