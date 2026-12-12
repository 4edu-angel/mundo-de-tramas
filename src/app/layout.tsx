import type { Metadata, Viewport } from "next";
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/eb-garamond/400.css";
import "@fontsource/eb-garamond/500.css";
import "@fontsource/eb-garamond/600.css";
import "@fontsource/eb-garamond/700.css";
import "@fontsource/eb-garamond/400-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mundo de Tramas — Livro de Regras Digital Interativo",
  description:
    "Explore o Livro de Regras de Mundo de Tramas em uma experiência tridimensional interativa com física realista de páginas, índice medieval, pesquisa de regras e marcadores.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#090909",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#090909] font-serif text-[#F3E2BE] antialiased selection:bg-[#790D0D] selection:text-[#F3E2BE]">
        {children}
      </body>
    </html>
  );
}
