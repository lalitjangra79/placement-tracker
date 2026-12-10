import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import MotionProvider from "@/components/motion/MotionProvider";
import motionStyles from "@/components/motion/motion.module.css";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://placement-trackers.vercel.app"),
  title: { default: "Proof of Work | An evidence-first resume", template: "%s | Proof of Work" },
  description: "Match a job post to public GitHub projects and authored commits. See the evidence gaps and share your report.",
  openGraph: { images: [{ url: "/assets/og-home.webp", width: 1200, height: 630, alt: "Proof of Work" }] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className={`min-h-full flex flex-col ${motionStyles.scope}`}>
        <AuthProvider><MotionProvider>{children}</MotionProvider></AuthProvider>
      </body>
    </html>
  );
}
