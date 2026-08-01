import { ClerkProvider } from '@clerk/nextjs'
import { Inter } from 'next/font/google'
import type { Metadata } from 'next'
import './globals.css'

// Using Inter font for a sleek, professional look
const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'VivaGuard | Enterprise Proctoring',
  description: 'Premium AI-powered code proctoring platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        {/* Added global dark mode background and text colors to the body */}
        <body className={`${inter.className} bg-zinc-950 text-zinc-50 min-h-screen antialiased`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}