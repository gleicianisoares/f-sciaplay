import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LearningProvider, useLearning } from './progress-context';
import { OrbitalExperiment } from './orbital-experiment';

function ChallengeHarness() {
  const { updateOrbital, progress, ready } = useLearning();
  return <><button onClick={() => updateOrbital({ step: 4 })}>Abrir desafio</button><span data-testid="xp">{ready ? progress.xp : 'loading'}</span><OrbitalExperiment/></>;
}
describe('Orbital completion preserves earned progress', () => {
  it.each([0, 10])('adds no XP when orbital feedback mounts, starting with %s XP', async xp => {
    localStorage.clear();
    const saved = { completed: xp ? ['peso-e-massa'] : [], xp };
    localStorage.setItem('microciencia-progress-v1', JSON.stringify(saved));
    const view = render(<LearningProvider><ChallengeHarness/></LearningProvider>);
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe(String(xp)));
    fireEvent.click(screen.getByText('Abrir desafio'));
    fireEvent.click(screen.getByRole('button', { name: 'A O satélite a 400 km.' }));
    fireEvent.click(screen.getByRole('button', { name: 'Verificar resposta' }));
    await screen.findByRole('status');
    expect(screen.getByTestId('xp').textContent).toBe(String(xp));
    expect(JSON.parse(localStorage.getItem('microciencia-progress-v1') ?? 'null')).toEqual(saved);
    fireEvent.click(screen.getByRole('button', { name: 'Repetir missão' }));
    expect(screen.getByTestId('xp').textContent).toBe(String(xp));
    view.unmount(); localStorage.clear();
  });
});