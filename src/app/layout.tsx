import type { Metadata } from 'next';
import { Fraunces, Source_Sans_3 } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const display = Fraunces({ subsets: ['latin'], variable: '--font-display' });
const sans = Source_Sans_3({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'HablaCampus · Inglés para el trabajo',
  description:
    'Plataforma de cursos de inglés para academias en Guatemala y Centroamérica. Temarios, exámenes, tutor personal y panel de administración.',
};

const themeScript = `
(function(){
  try {
    var saved = localStorage.getItem('hablacampus-theme');
    var dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${display.variable} ${sans.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
