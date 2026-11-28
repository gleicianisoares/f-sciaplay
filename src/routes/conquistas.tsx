import { createFileRoute } from '@tanstack/react-router';
import { AchievementsPage } from '@/components/science/pages';
export const Route = createFileRoute('/conquistas')({
  head: () => ({ meta: [{ title: 'Conquistas | Microexperimentação Científica' }, { name: 'description', content: 'Acompanhe suas experiências concluídas, seus pontos de experiência e seus selos educativos.' }, { property: 'og:title', content: 'Conquistas | Microexperimentação Científica' }, { property: 'og:description', content: 'Cada descoberta conta na sua jornada científica. Confira seu progresso e suas recompensas.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: AchievementsPage,
});
