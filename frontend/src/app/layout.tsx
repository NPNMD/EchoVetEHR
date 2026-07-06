import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EchoVetEHR",
  description: "Open, AI-ready veterinary EHR command center.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
