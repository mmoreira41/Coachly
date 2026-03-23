import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Coachly — Personal Trainer SaaS',
  description: 'A plataforma profissional para personal trainers acompanharem a evolução dos seus alunos.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="bg-bg text-text-body antialiased">
        {children}
      </body>
    </html>
  )
}
