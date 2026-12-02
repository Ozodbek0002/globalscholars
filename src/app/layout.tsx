import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GLOBAL SCHOLARS SCIENTIFIC PUBLISHING",
  description:
    "Open-access academic journals and international scientific-practical conferences publishing portal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" className="h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full flex flex-col bg-white text-slate-900 font-sans"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
