export const APP_NAME = 'Plataforma de Microexperimentação Científica';
export const ACTIVITY_ID = 'peso-e-massa';
export const COASTER_ACTIVITY_ID = 'montanha-russa';
export const DOPPLER_ACTIVITY_ID = 'efeito-doppler';
export const RELATIVITY_ACTIVITY_ID = 'relatividade-especial';
export const PHOTO_ACTIVITY_ID = 'efeito-fotoeletrico';
const REWARDED_ACTIVITIES = [ACTIVITY_ID, COASTER_ACTIVITY_ID, DOPPLER_ACTIVITY_ID, RELATIVITY_ACTIVITY_ID, PHOTO_ACTIVITY_ID];
export const XP_PER_ACTIVITY = 10;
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
  { id: 'energia', title: 'Montanha-russa radical', topic: 'Energia mecânica', icon: 'coaster', available: true, className: 'energy' },
  { id: 'som', title: 'O som em movimento', topic: 'Efeito Doppler', icon: 'sound', available: true, className: 'sound' },
  { id: 'tempo', title: 'Uma viagem pelo tempo', topic: 'Relatividade Especial', icon: 'time', available: true, className: 'time' },
  { id: 'luz', title: 'Quando a luz arranca elétrons', topic: 'Efeito fotoelétrico', icon: 'light', available: true, className: 'light' },
] as const;
export type Episode = typeof episodes[number];
export type Progress = { completed: string[]; xp: number };
export const EMPTY_PROGRESS: Progress = { completed: [], xp: 0 };
export function completeActivity(progress: Progress, id: string = ACTIVITY_ID): Progress {
  if (progress.completed.includes(id)) return progress;
  return { completed: [...progress.completed, id], xp: progress.xp + XP_PER_ACTIVITY };
}
/** Episodes (of the five planned) with their rewarded activity completed. */
export function completedEpisodes(progress: Progress) {
  return { espaco: progress.completed.includes(ACTIVITY_ID), energia: progress.completed.includes(COASTER_ACTIVITY_ID), som: progress.completed.includes(DOPPLER_ACTIVITY_ID), tempo: progress.completed.includes(RELATIVITY_ACTIVITY_ID), luz: progress.completed.includes(PHOTO_ACTIVITY_ID) };
}
export function parseProgress(raw: string | null): Progress {
  try {
    const data: unknown = JSON.parse(raw ?? 'null');
    if (typeof data === 'object' && data !== null && 'completed' in data && Array.isArray(data.completed)) {
      const list: unknown[] = data.completed;
      const completed = REWARDED_ACTIVITIES.filter(id => list.includes(id));
      return { completed, xp: completed.length * XP_PER_ACTIVITY };
    }
  } catch { /* Invalid browser data is treated as empty progress. */ }
  return EMPTY_PROGRESS;
}
export function isCorrectChallenge(answer: string) { return answer === 'B'; }
