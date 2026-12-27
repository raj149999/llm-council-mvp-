import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Signal — Tech Intelligence",
  description: "AI, startups, funding and technology news — explained clearly."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}