import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito, Caveat } from 'next/font/google';
import { Shell } from '@/components/shell';
import { AudioPlayer } from '@/components/audio';
import './globals.css';
import { APP_NAME } from '@/lib/brand';
const fredoka = Fredoka({ subsets: ['latin'], variable: '--font-heading' });
const nunito = Nunito({ subsets: ['latin'], variable: '--font-body' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-hand' });
export const metadata: Metadata = {
  title: { default: `${APP_NAME} · Seu caderno de espanhol`, template: `%s · ${APP_NAME}` },
  description: 'Um caderno interativo para aprender espanhol no seu ritmo.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: APP_NAME },
};
export const viewport: Viewport = { themeColor: '#FFF9ED', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${fredoka.variable} ${nunito.variable} ${caveat.variable}`}>
        <Shell>{children}</Shell>
        <AudioPlayer />
      </body>
    </html>
  );
}
