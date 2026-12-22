import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RegisterServiceWorker } from "@/app/register-sw";

export const metadata: Metadata = {
  title: "Jumuiya Ndogo za Kikristo",
  description: "Mfumo wa usimamizi wa Jumuiya Ndogo za Kikristo Tanzania",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0F2942",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sw">
      <body>
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
