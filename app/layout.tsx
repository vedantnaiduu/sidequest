import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import Header from "@/components/Header"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "SideQuest — What are we doing tonight?",
  description:
    "Discover niche, spontaneous things to do in Sammamish, Issaquah, and Seattle. Find your vibe.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-white min-h-screen`}>
        <Header />
        <main className="pt-14">{children}</main>
      </body>
    </html>
  )
}
