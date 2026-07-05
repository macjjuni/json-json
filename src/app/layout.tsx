import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "json-json — Beautiful JSON Formatter & Validator",
  description:
    "Format, validate, and minify JSON right in your browser. Everything runs client-side — your data never leaves your device.",
  keywords: ["json formatter", "json validator", "json beautifier", "json minify", "json viewer"],
  openGraph: {
    title: "json-json — Beautiful JSON Formatter",
    description: "Format, validate, and minify JSON — 100% in your browser.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f17" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
