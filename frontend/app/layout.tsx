import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LLM Council — Think beyond one AI",
  description: "Five perspectives. Independent reviews. One final verdict.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
