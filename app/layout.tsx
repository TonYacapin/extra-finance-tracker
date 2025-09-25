import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Navigation } from "@/components/navigation"
import { ThemeProvider } from "@/components/theme-provider"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "ExTra - Personal Finance Tracker",
  description: "Track your expenses, manage your budget, and achieve your financial goals",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} font-sans antialiased`}>
      <body>
        <ThemeProvider defaultTheme="system" storageKey="extra-theme">
          <div className="min-h-screen bg-background">
            <Navigation />
            <main className="lg:pl-64">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
