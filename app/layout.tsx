import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./dojo.css";
import "./board.css";

export const metadata: Metadata = {
  title: "Chicken Ninja",
  icons: { icon: "/logo.webp" },
  description:
    "A touch-friendly arcade game about swiping through flying poultry and dodging bats.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
