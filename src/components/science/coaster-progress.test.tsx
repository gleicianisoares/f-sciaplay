import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LearningProvider, useLearning } from './progress-context';
import { CoasterExperiment } from './coaster-experiment';

function Harness() {
  const { updateCoaster, progress, ready } = useLearning();
  return <><button onClick={() => updateCoaster({ step: 4 })}>Abrir desafio</button><span data-testid="xp">{ready ? progress.xp : 'loading'}</span><CoasterExperiment/></>;
}
const KEY = 'microciencia-progress-v1';
describe('Coaster completion awards 10 XP once', () => {
  it('adds 10 XP after feedback, keeps gravity XP and never duplicates on repeat', async () => {
    localStorage.setItem(KEY, JSON.stringify({ completed: ['peso-e-massa'], xp: 10 }));
    const view = render(<LearningProvider><Harness/></LearningProvider>);
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe('10'));
    const answer = async () => {
      fireEvent.click(screen.getByText('Abrir desafio'));
      fireEvent.click(screen.getByRole('button', { name: 'B Fica mais difícil completar o looping.' }));
      expect(screen.getByTestId('xp').textContent).not.toBe('loading');
      fireEvent.click(screen.getByRole('button', { name: 'Verificar resposta' }));
      await screen.findByRole('status');
    };
    await answer();
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe('20'));
    fireEvent.click(screen.getByRole('button', { name: 'Repetir experiência' }));
    await answer();
    expect(screen.getByTestId('xp').textContent).toBe('20');
    await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({ completed: ['peso-e-massa', 'montanha-russa'], xp: 20 }));
    view.unmount(); localStorage.clear();
  });
});
