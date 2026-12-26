'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  House,
  BookOpen,
  CalendarDays,
  NotebookPen,
  Languages,
  RotateCcw,
  MessageCircle,
  ChartNoAxesColumnIncreasing,
  Settings,
  ArrowUpRight,
  Menu,
  X,
  WifiOff,
} from 'lucide-react';
import { useStudy } from '@/hooks/use-study';
import { Luma } from './luma';
import { levelFromXP } from '@/lib/gamification';
import { APP_NAME } from '@/lib/brand';
const nav = [
  ['/', 'Início', House],
  ['/curso', 'Meu curso', BookOpen],
  ['/calendario', 'Calendário', CalendarDays],
  ['/caderno', 'Meu caderno', NotebookPen],
  ['/vocabulario', 'Vocabulário', Languages],
  ['/revisao', 'Revisão', RotateCcw],
  ['/professora', 'Conversar com Sofía', MessageCircle],
  ['/progresso', 'Meu progresso', ChartNoAxesColumnIncreasing],
  ['/configuracoes', 'Configurações', Settings],
] as const;
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(),
    [more, setMore] = useState(false),
    [offline, setOffline] = useState(false);
  const { settings, stats } = useStudy();
  useEffect(() => {
    document.documentElement.style.fontSize = `${settings.fontSize}px`;
  }, [settings.fontSize]);
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
    // Cached HTML is the offline navigation contract; do not request an uncached RSC payload.
    const navigateOffline = (event: MouseEvent) => {
      if (navigator.onLine || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      const anchor = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.download || anchor.target === '_blank') return;
      const target = new URL(anchor.href);
      if (
        target.origin !== location.origin ||
        (target.pathname === location.pathname && target.hash)
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      location.assign(target.href);
    };
    document.addEventListener('click', navigateOffline, true);
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      document.removeEventListener('click', navigateOffline, true);
    };
  }, []);
  return (
    <>
      <a className="skip-link" href="#main">
        Pular para o conteúdo
      </a>
      <aside className="sidebar">
        <Link className="brand" href="/">
          <span className="brand-icon">¡h!</span>
          <span>
            {APP_NAME}
            <small>seu caderno de espanhol</small>
          </span>
        </Link>
        <div className="sidebar-label">UM POUQUINHO, TODO DIA</div>
        <nav aria-label="Navegação principal">
          {nav.map(([href, label, Icon], i) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? 'page' : undefined}
              className={`${path === href ? 'active' : ''} ${i === 6 ? 'tutor-link' : ''}`}
            >
              <Icon size={19} />
              {label}
              {i === 6 && <span className="tiny-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Luma mood="review" />
          <p>
            Um passo de cada vez.
            <br />
            <span className="handwritten">Você vai longe!</span>
          </p>
          <div className="profile">
            <span>{settings.name.charAt(0).toLocaleUpperCase('pt-BR')}</span>
            <div>
              {settings.name}
              <small>Aprendendo a se conectar</small>
            </div>
            <Link href="/configuracoes" aria-label="Editar perfil">
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </aside>
      <div className={`app-body ${path.startsWith('/pratica/') ? 'practice-route' : ''}`}>
        <header className="topbar">
          <span>
            Meu cantinho de aprendizado <span className="topbar-separator">/</span>{' '}
            <strong>{nav.find((x) => x[0] === path)?.[1] ?? 'Minha aula'}</strong>
          </span>
          <span className="topbar-right">
            <span className="status-dot" /> {offline ? 'Modo offline' : 'Salvo neste dispositivo'}{' '}
            <span className="xp-badge">
              Nível {levelFromXP(stats.xp).level} · ✧ {stats.xp} XP
            </span>
            <span className="avatar">{settings.name.charAt(0).toLocaleUpperCase('pt-BR')}</span>
          </span>
        </header>
        {offline && (
          <div className="offline-banner">
            <WifiOff size={16} /> Conteúdo local disponível. A professora com IA precisa de conexão.
          </div>
        )}
        <main id="main" className="main-content">
          {children}
        </main>
        <footer className="page-footer">
          Feito para aprender no seu ritmo. <span lang="es">Un día a la vez.</span>
          <span>{APP_NAME} · Caderno 01</span>
        </footer>
      </div>
      <nav
        className={`mobile-nav ${path.startsWith('/pratica/') ? 'mobile-nav-practice' : ''}`}
        aria-label="Navegação no celular"
      >
        {[nav[0], nav[1], nav[5], nav[3]].map(([href, label, Icon]) => (
          <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>
            <Icon size={21} />
            {href === '/curso' ? 'Aulas' : label.replace('Meu ', '')}
          </Link>
        ))}
        <button aria-expanded={more} onClick={() => setMore(!more)}>
          {more ? <X size={21} /> : <Menu size={21} />}Mais
        </button>
      </nav>
      {more && (
        <div className="more-panel">
          <h2>Seu caderno</h2>
          {nav.slice(2).map(([href, label, Icon]) => (
            <Link href={href} key={href} onClick={() => setMore(false)}>
              <Icon size={20} />
              {label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
