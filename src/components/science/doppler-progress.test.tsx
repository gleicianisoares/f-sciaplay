import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LearningProvider, useLearning } from './progress-context';
import { DopplerExperiment } from './doppler-experiment';

function Harness() {
  const { updateDoppler, progress, ready } = useLearning();
  return <><button onClick={() => updateDoppler({ step: 4 })}>Abrir desafio</button><span data-testid="xp">{ready ? progress.xp : 'loading'}</span><DopplerExperiment/></>;
}
const KEY = 'microciencia-progress-v1';
describe('Doppler completion awards 10 XP once', () => {
  it('adds 10 XP after feedback, keeps gravity XP and never duplicates on repeat', async () => {
    localStorage.setItem(KEY, JSON.stringify({ completed: ['peso-e-massa', 'montanha-russa'], xp: 20 }));
    const view = render(<LearningProvider><Harness/></LearningProvider>);
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe('20'));
    const answer = async () => {
      fireEvent.click(screen.getByText('Abrir desafio'));
      fireEvent.click(screen.getByRole('button', { name: 'B Diminui.' }));
      expect(screen.getByTestId('xp').textContent).not.toBe('loading');
      fireEvent.click(screen.getByRole('button', { name: 'Verificar resposta' }));
      await screen.findByRole('status');
    };
    await answer();
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe('30'));
    fireEvent.click(screen.getByRole('button', { name: 'Repetir experiência' }));
    await answer();
    expect(screen.getByTestId('xp').textContent).toBe('30');
    await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({ completed: ['peso-e-massa', 'montanha-russa', 'efeito-doppler'], xp: 30 }));
    view.unmount(); localStorage.clear();
  });
});
