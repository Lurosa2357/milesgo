import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MilesGO — Assistente de Cotação e Rotas",
  description:
    "Assistente interno do Time de Emissões: rotas, custo do milheiro, modelo de cotação e atendimento.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
