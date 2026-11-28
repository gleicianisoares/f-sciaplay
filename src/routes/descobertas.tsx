import { createFileRoute } from '@tanstack/react-router';
import { DiscoveriesPage } from '@/components/science/pages';
export const Route = createFileRoute('/descobertas')({
  head: () => ({ meta: [{ title: 'Descobertas | Microexperimentação Científica' }, { name: 'description', content: 'Descubra quanto você pesaria em Marte em uma experiência interativa sobre massa, peso e gravidade.' }, { property: 'og:title', content: 'Descobertas | Microexperimentação Científica' }, { property: 'og:description', content: 'Explore a gravidade na Terra, na Lua e em Marte, faça previsões e aprenda experimentando.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: DiscoveriesPage,
});
