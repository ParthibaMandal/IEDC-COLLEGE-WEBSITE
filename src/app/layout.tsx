import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MotionProvider } from "@/components/shared/motion-provider";
import { LabAuthProvider } from "@/components/auth/lab-auth-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { siteConfig } from "@/data/projects";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const faviconSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230e5a4c' stroke-width='2'%3E%3Crect x='4' y='4' width='16' height='16' rx='2' fill='%23f7f7f5'/%3E%3Crect x='9' y='9' width='6' height='6'/%3E%3Cpath d='M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3'/%3E%3C/svg%3E";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${siteConfig.shortName} — College Engineering Portfolio`,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  icons: {
    icon: faviconSvg,
  },
  openGraph: {
    title: `${siteConfig.shortName} — College Engineering Portfolio`,
    description:
      "Student-built robotics, IoT, embedded, FPGA, and power electronics prototypes from the campus IEDC hardware lab.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f7f5",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main-content"
          className="fixed -top-14 left-4 z-50 rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-[top] duration-150 focus:top-4"
        >
          Skip to main content
        </a>
        <MotionProvider>
          <LabAuthProvider>
            <TooltipProvider>
              <SiteHeader />
              <main id="main-content" className="flex-1">
                {children}
              </main>
              <SiteFooter />
            </TooltipProvider>
          </LabAuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
