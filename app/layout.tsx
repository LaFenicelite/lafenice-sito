import type { Metadata } from "next";
import { Bodoni_Moda, Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Fenice — La cura come scienza. La bellezza come conseguenza.",
  description:
    "La Fenice è il distributore-consulente di riferimento per la cosmetica professionale capelli e corpo nel centro-sud Italia. Non vendiamo prodotti: proponiamo percorsi di cura.",
  openGraph: {
    title: "La Fenice",
    description: "La cura come scienza. La bellezza come conseguenza.",
    type: "website",
    locale: "it_IT",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${bodoni.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
