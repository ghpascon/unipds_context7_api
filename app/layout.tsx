import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hello World · Auth Demo",
  description: "Demo local de autenticação com Better Auth, GitHub e SQLite.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
