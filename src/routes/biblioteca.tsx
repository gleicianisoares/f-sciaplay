import { createFileRoute } from '@tanstack/react-router';
import { LibraryPage } from '@/components/science/pages';
export const Route = createFileRoute('/biblioteca')({
  head: () => ({ meta: [{ title: 'Biblioteca | Microexperimentação Científica' }, { name: 'description', content: 'Conheça os cinco episódios de Física para o Ensino Médio e explore a atividade disponível de gravitação.' }, { property: 'og:title', content: 'Biblioteca | Microexperimentação Científica' }, { property: 'og:description', content: 'Um catálogo de episódios sobre gravidade, energia, som, tempo e luz.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: LibraryPage,
});
