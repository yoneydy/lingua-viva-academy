import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import { SessionProvider } from '@/components/SessionProvider'

export const metadata: Metadata = {
  title: { default: 'Língua Viva Academy', template: '%s | Língua Viva' },
  description: 'Academia online de portugués — desde principiante hasta avanzado.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col bg-white text-slate-900 antialiased">
        <SessionProvider>
          {children}
          <Toaster richColors position="top-right" />
        </SessionProvider>
      </body>
    </html>
  )
}
