import { Link } from '@tanstack/react-router';
import { Atom, Compass, BookOpen, Award, Sparkles, ArrowUpRight, LockKeyhole, Rocket } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLearning } from './progress-context';
import { APP_NAME, completedEpisodes, episodes, type Episode } from '@/lib/science/model';
import { EpisodeArt } from './artwork';
import { Button } from '@/components/ui/button';
const navItems = [{ to: '/descobertas', label: 'Descobertas', Icon: Compass }, { to: '/biblioteca', label: 'Biblioteca', Icon: BookOpen }, { to: '/conquistas', label: 'Conquistas', Icon: Award }] as const;
export function AppShell({ children }: { children: ReactNode }) {
  const { progress, storageError } = useLearning();
  return <div className="app-shell"><a href="#conteudo" className="skip-link">Pular para o conteúdo</a><header className="site-header"><div className="header-inner"><Link to="/descobertas" className="brand" aria-label={APP_NAME}><span className="brand-mark"><Atom size={26}/></span><span>Microexperimentação<span className="brand-subtitle">CIENTÍFICA</span></span></Link><nav className="main-nav" aria-label="Navegação principal">{navItems.map(({ to, label, Icon }) => <Link key={to} to={to} activeProps={{ className: 'nav-item active' }} inactiveProps={{ className: 'nav-item' }}><Icon size={19}/><span>{label}</span></Link>)}</nav><div className="header-progress"><Sparkles size={16}/><span>{progress.xp} XP</span><span className="student-avatar">E</span></div></div></header><main id="conteudo" className="main-content">{storageError && <p role="status" className="storage-warning">O navegador não permitiu salvar seu progresso. Ele será mantido apenas enquanto esta página estiver aberta.</p>}{children}</main><footer className="site-footer"><span><Atom size={14}/> Ciência em pequenas descobertas.</span><span>Hack Brasil 2026 <span className="footer-dot">·</span> Acesso à Educação</span></footer></div>;
}
export function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="page-heading"><div><p className="eyebrow"><span/>{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div><span className="education-tag"><BookOpen size={14}/> Ensino Médio</span></div>;
}
export function EpisodeCard({ episode }: { episode: Episode }) {
  const { selectActivity } = useLearning();
  return <article className="episode-card"><EpisodeArt episode={episode}/><div className="episode-card-content"><span className={episode.available ? 'status available' : 'status'}>{episode.available ? <><span/> Disponível</> : <><LockKeyhole size={12}/> Em desenvolvimento</>}</span><h2>{episode.title}</h2><p>{episode.topic}</p>{episode.available ? <Button asChild variant="outline" className="w-full mt-5"><Link to="/descobertas" onClick={() => selectActivity(episode.id === 'energia' ? 'montanha' : episode.id === 'som' ? 'doppler' : episode.id === 'tempo' ? 'relatividade' : episode.id === 'luz' ? 'fotoeletrico' : 'peso')}>Explorar episódio <ArrowUpRight size={16}/></Link></Button> : <p className="coming-note">Novas descobertas em breve</p>}</div></article>;
}
export function JourneyAside() {
  const { progress } = useLearning();
  const eps = completedEpisodes(progress);
  const count = Number(eps.espaco) + Number(eps.energia) + Number(eps.som) + Number(eps.tempo) + Number(eps.luz);
  return <aside className="journey-aside"><section className="journey-section"><div className="section-title"><h2>Sua jornada</h2><Sparkles size={18} className="text-reward"/></div><div className="journey-stats"><div><strong>{progress.xp}<span> XP</span></strong><p>Conhecimento conquistado</p></div><span className="journey-icon"><Rocket size={23}/></span></div><div className="progress-label"><span>Episódios concluídos</span><span>{count}/{episodes.length}</span></div><progress value={count} max={episodes.length} aria-label="Episódios concluídos"/><p className="journey-copy">{count === episodes.length ? 'Jornada concluída! Você completou os cinco episódios.' : count > 0 ? 'Suas descobertas estão crescendo. Continue explorando!' : 'Toda grande descoberta começa com uma pergunta.'}</p><Link to="/conquistas" className="text-link">Ver minhas conquistas <ArrowUpRight size={15}/></Link></section>{episodes.some(ep => !ep.available) && <section className="upcoming-section"><div className="section-title"><h2>Próximas descobertas</h2><span className="tiny-tag">EM BREVE</span></div>{episodes.filter(ep => !ep.available).map(ep => <div className="upcoming-item" key={ep.id}><EpisodeArt episode={ep}/><div><h3>{ep.title}</h3><p>{ep.topic}</p></div><LockKeyhole size={14}/></div>)}<Link to="/biblioteca" className="text-link">Explorar a biblioteca <ArrowUpRight size={15}/></Link></section>}<div className="science-note"><Atom size={24}/><p>Não é mágica.<br/><strong>É você fazendo ciência.</strong></p></div></aside>;
}
