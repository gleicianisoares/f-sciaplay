import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LearningProvider, useLearning } from './progress-context';
import { RelativityExperiment } from './relativity-experiment';

function Harness() {
  const { updateRelativity, progress, ready } = useLearning();
  return <><button onClick={() => updateRelativity({ step: 4 })}>Abrir desafio</button><span data-testid="xp">{ready ? progress.xp : 'loading'}</span><RelativityExperiment/></>;
}
const KEY = 'microciencia-progress-v1';
describe('Relativity completion awards 10 XP once', () => {
  it('adds 10 XP after feedback, keeps gravity XP and never duplicates on repeat', async () => {
    localStorage.setItem(KEY, JSON.stringify({ completed: ['peso-e-massa', 'montanha-russa', 'efeito-doppler'], xp: 30 }));
    const view = render(<LearningProvider><Harness/></LearningProvider>);
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe('30'));
    const answer = async () => {
      fireEvent.click(screen.getByText('Abrir desafio'));
      fireEvent.click(screen.getByRole('button', { name: 'B 1 hora e 40 minutos.' }));
      expect(screen.getByTestId('xp').textContent).not.toBe('loading');
      fireEvent.click(screen.getByRole('button', { name: 'Verificar resposta' }));
      await screen.findByRole('status');
    };
    await answer();
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe('40'));
    fireEvent.click(screen.getByRole('button', { name: 'Repetir experiência' }));
    await answer();
    expect(screen.getByTestId('xp').textContent).toBe('40');
    await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({ completed: ['peso-e-massa', 'montanha-russa', 'efeito-doppler', 'relatividade-especial'], xp: 40 }));
    view.unmount(); localStorage.clear();
  });
});
