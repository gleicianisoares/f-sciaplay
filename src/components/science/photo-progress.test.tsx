import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LearningProvider, useLearning } from './progress-context';
import { PhotoExperiment } from './photo-experiment';

function Harness() {
  const { updatePhoto, progress, ready } = useLearning();
  return <><button onClick={() => updatePhoto({ step: 4 })}>Abrir desafio</button><span data-testid="xp">{ready ? progress.xp : 'loading'}</span><PhotoExperiment/></>;
}
const KEY = 'microciencia-progress-v1';
describe('Photoelectric completion awards 10 XP once', () => {
  it('adds 10 XP after feedback, keeps gravity XP and never duplicates on repeat', async () => {
    localStorage.setItem(KEY, JSON.stringify({ completed: ['peso-e-massa', 'montanha-russa', 'efeito-doppler', 'relatividade-especial'], xp: 40 }));
    const view = render(<LearningProvider><Harness/></LearningProvider>);
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe('40'));
    const answer = async () => {
      fireEvent.click(screen.getByText('Abrir desafio'));
      fireEvent.click(screen.getByRole('button', { name: 'B A emissão continuará não ocorrendo.' }));
      expect(screen.getByTestId('xp').textContent).not.toBe('loading');
      fireEvent.click(screen.getByRole('button', { name: 'Verificar resposta' }));
      await screen.findByRole('status');
    };
    await answer();
    await waitFor(() => expect(screen.getByTestId('xp').textContent).toBe('50'));
    fireEvent.click(screen.getByRole('button', { name: 'Repetir experiência' }));
    await answer();
    expect(screen.getByTestId('xp').textContent).toBe('50');
    await waitFor(() => expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({ completed: ['peso-e-massa', 'montanha-russa', 'efeito-doppler', 'relatividade-especial', 'efeito-fotoeletrico'], xp: 50 }));
    view.unmount(); localStorage.clear();
  });
});
