import type { Metadata, Viewport } from "next";
import "./globals.css";


const DESCRIPTION =
  "Full-stack developer in Kathmandu. I build free, local alternatives to software you should not have to subscribe to.";

const IMAGE = { url: "/og.png?v=2", width: 1200, height: 630, alt: "Ishan Panta, full-stack developer" };

export const metadata: Metadata = {
  metadataBase: new URL("https://ishanpanta.com.np"),
  title: "Ishan Panta",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Ishan Panta",
    description: DESCRIPTION,
    url: "/",
    type: "website",
    images: [IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ishan Panta",
    description: DESCRIPTION,
    creator: "@1shanpanta",
    images: [IMAGE],
  },
};

export const viewport: Viewport = {
  themeColor: "#100c09",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
