import type { Metadata } from "next";
import "./globals.css";
import siteConfig from "../site.config.json";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${siteConfig.domain}`),
  title: "Al-Rayyan Engineering | Electrical, Mechanical, Civil & Solar",
  description:
    "Engineering services in Karachi, Pakistan, including electrical utility works, mechanical and civil projects, and solar installation and maintenance.",
  icons: {
    icon: "/images/al-rayyan-logo.jpg",
    shortcut: "/images/al-rayyan-logo.jpg",
  },
  alternates: { canonical: "/" },
  openGraph: {
    title: "Al-Rayyan Engineering",
    description: "Electrical, mechanical, civil and solar project delivery in Karachi, Pakistan.",
    type: "website",
    url: "/",
    images: [{ url: "/images/hero-utility.png", alt: "Al-Rayyan Engineering utility project work" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
