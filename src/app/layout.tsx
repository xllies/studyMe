import type { Metadata } from 'next'
import './globals.css'
import { buildGoogleFontsUrl } from '@/lib/themes'

export const metadata: Metadata = {
  title: 'Klear — Turn lectures into interactive learning',
  description: 'Upload your lecture PDFs and get an interactive, chaptered study session tailored to your interests.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-theme="clean">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={buildGoogleFontsUrl()} rel="stylesheet" />
        {/* Inline script: read theme from sessionStorage before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
(function(){
  try {
    var d = sessionStorage.getItem('klear-session');
    if (d) {
      var s = JSON.parse(d);
      if (s && s.theme) document.documentElement.setAttribute('data-theme', s.theme);
    }
  } catch(e){}
})();
`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
