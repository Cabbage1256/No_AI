import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'YuruPlan AI',
  description: '智能任务管理应用',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <script dangerouslySetInnerHTML={{
          __html: `
            tailwind.config = {
              darkMode: 'class',
              theme: {
                extend: {
                  colors: {
                    brand: {
                      DEFAULT: 'var(--color-brand-default)', 
                      light: 'var(--color-brand-light)',   
                      hover: 'var(--color-brand-hover)',
                      text: 'var(--color-brand-text)'
                    },
                    dark: {
                      bg: '#0f172a',
                      card: '#1e293b',
                      text: '#f1f5f9'
                    }
                  },
                  fontFamily: {
                    sans: ['Quicksand', 'Noto Sans SC', 'sans-serif'],
                    calligraphy: ['"Ma Shan Zheng"', 'cursive'],
                    timer: ['"Orbitron"', 'monospace'],
                  }
                }
              }
            }
          `
        }} />
        <link href="https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=Noto+Sans+SC:wght@400;500;700&family=Quicksand:wght@500;700&family=Orbitron:wght@500;700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="text-slate-800 antialiased selection:bg-brand-light selection:text-brand-DEFAULT transition-colors duration-500">
        {children}
      </body>
    </html>
  )
}
