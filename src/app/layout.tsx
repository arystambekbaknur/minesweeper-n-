import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Сапёр",
  description:
    "Сапёр в браузере: три сложности, история, статистика, тёмная и светлая тема, опциональная синхронизация через Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className="h-full antialiased"
      data-theme="dark"
      data-skin="forest"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
