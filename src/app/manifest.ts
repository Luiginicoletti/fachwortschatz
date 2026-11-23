import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fachwortschatz — Base de Conhecimento Técnico Interconectada",
    short_name: "Fachwortschatz",
    description:
      "Plataforma open-source de conhecimento técnico interconectado: Problema → Conceito → Técnica → Implementação → Instrução para IA.",
    start_url: "/",
    display: "standalone",
    background_color: "#090A0D",
    theme_color: "#090A0D",
    lang: "pt-BR",
    categories: ["developer", "education", "reference", "productivity"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
