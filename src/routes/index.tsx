import { createFileRoute, Navigate } from '@tanstack/react-router';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Microexperimentação Científica | Comece sua descoberta' }, { name: 'description', content: 'Aprenda Física fazendo previsões, experimentando e descobrindo fenômenos do cotidiano.' }, { property: 'og:title', content: 'Microexperimentação Científica | Comece sua descoberta' }, { property: 'og:description', content: 'Uma jornada de experimentos interativos de Física para estudantes do Ensino Médio.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Index,
});
function Index() { return <Navigate to="/descobertas" replace/>; }
