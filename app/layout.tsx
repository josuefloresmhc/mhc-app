import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MHC Scripts | The Midnight Method™",
  description:
    "Create personalized video scripts with Midnight Hour Creative's proprietary Midnight Method™. Choose your script quantity and video length.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
