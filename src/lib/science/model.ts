export const APP_NAME = 'Plataforma de Microexperimentação Científica';
export const ACTIVITY_ID = 'peso-e-massa';
export const MASS_MIN = 10;
export const MASS_MAX = 120;
export const INITIAL_MASS = 60;
export const bodies = [
  { id: 'terra', name: 'Terra', gravity: 9.81, className: 'earth', detail: 'Nosso ponto de partida' },
  { id: 'lua', name: 'Lua', gravity: 1.62, className: 'moon', detail: 'Nosso satélite natural' },
  { id: 'marte', name: 'Marte', gravity: 3.71, className: 'mars', detail: 'O planeta vermelho' },
] as const;
export type BodyId = typeof bodies[number]['id'];
export function calculateWeight(mass: number, gravity: number) { return Math.round(mass * gravity * 100) / 100; }
export const formatNumber = (value: number) => value.toLocaleString('pt-BR', { maximumFractionDigits: 2, minimumFractionDigits: 1 });
export const episodes = [
  { id: 'espaco', title: 'Missão espacial', topic: 'Gravitação e movimento orbital', icon: 'rocket', available: true, className: 'space' },
  { id: 'energia', title: 'Montanha-russa radical', topic: 'Energia mecânica', icon: 'coaster', available: false, className: 'energy' },
  { id: 'som', title: 'O som em movimento', topic: 'Efeito Doppler', icon: 'sound', available: false, className: 'sound' },
  { id: 'tempo', title: 'Uma viagem pelo tempo', topic: 'Relatividade Especial', icon: 'time', available: false, className: 'time' },
  { id: 'luz', title: 'Quando a luz arranca elétrons', topic: 'Efeito fotoelétrico', icon: 'light', available: false, className: 'light' },
] as const;
export type Episode = typeof episodes[number];
export type Progress = { completed: string[]; xp: number };
export const EMPTY_PROGRESS: Progress = { completed: [], xp: 0 };
export function completeActivity(progress: Progress): Progress {
  if (progress.completed.includes(ACTIVITY_ID)) return progress;
  return { completed: [...progress.completed, ACTIVITY_ID], xp: progress.xp + 10 };
}
export function parseProgress(raw: string | null): Progress {
  try {
    const data: unknown = JSON.parse(raw ?? 'null');
    if (typeof data === 'object' && data !== null && 'completed' in data && Array.isArray(data.completed) && data.completed.includes(ACTIVITY_ID)) return { completed: [ACTIVITY_ID], xp: 10 };
  } catch { /* Invalid browser data is treated as empty progress. */ }
  return EMPTY_PROGRESS;
}
export function isCorrectChallenge(answer: string) { return answer === 'B'; }
