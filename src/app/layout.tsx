import type { Metadata } from "next";
import "./globals.css";
import { OperoProvider } from "@/context/OperoContext";

export const metadata: Metadata = {
  title: "Opero — Flowaxon Automation Workflow Dashboard",
  description:
    "Interactive automation workflow orchestration platform, visual builder, and AI assistant built from the Flowaxon Figma UI Kit.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#131313] selection:text-white dark:selection:bg-[#dadada] dark:selection:text-[#0d0d12]">
        <OperoProvider>{children}</OperoProvider>
      </body>
    </html>
  );
}
