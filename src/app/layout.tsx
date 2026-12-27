import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ka Bible Khasi",
  description: "Pule ia ka Testament Kaba Thymmai ha ka ktien Khasi.",
  applicationName: "Ka Bible Khasi",
};

export const viewport: Viewport = {
  themeColor: "#263b32",
  width: "device-width",
  initialScale: 1,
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
