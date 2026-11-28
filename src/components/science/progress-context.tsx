import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { COASTER_ACTIVITY_ID, DOPPLER_ACTIVITY_ID, RELATIVITY_ACTIVITY_ID, PHOTO_ACTIVITY_ID, completeActivity, EMPTY_PROGRESS, parseProgress, type Progress, type BodyId, INITIAL_MASS } from '@/lib/science/model';
import { INITIAL_ORBITAL_STATE, type OrbitalState } from '@/lib/science/orbital';
import { INITIAL_COASTER_STATE, type CoasterState } from '@/lib/science/coaster';
import { INITIAL_DOPPLER_STATE, type DopplerState } from '@/lib/science/doppler';
import { INITIAL_RELATIVITY_STATE, type RelativityState } from '@/lib/science/relativity';
import { INITIAL_PHOTO_STATE, type PhotoState } from '@/lib/science/photoelectric';
const STORAGE_KEY = 'microciencia-progress-v1';
type LearningState = { step: number; prediction: string; predictionSaved: boolean; mass: number; body: BodyId; answer: string; feedback: boolean };
const INITIAL_STATE: LearningState = { step: 0, prediction: '', predictionSaved: false, mass: INITIAL_MASS, body: 'terra', answer: '', feedback: false };
type LearningContext = { progress: Progress; ready: boolean; storageError: boolean; state: LearningState; update: (patch: Partial<LearningState>) => void; complete: () => void; repeat: () => void; activity: string; selectActivity: (value: string) => void; orbital: OrbitalState; updateOrbital: (patch: Partial<OrbitalState>) => void; repeatOrbital: () => void; coaster: CoasterState; updateCoaster: (patch: Partial<CoasterState>) => void; repeatCoaster: () => void; completeCoaster: () => void; doppler: DopplerState; updateDoppler: (patch: Partial<DopplerState>) => void; repeatDoppler: () => void; completeDoppler: () => void; relativity: RelativityState; updateRelativity: (patch: Partial<RelativityState>) => void; repeatRelativity: () => void; completeRelativity: () => void; photo: PhotoState; updatePhoto: (patch: Partial<PhotoState>) => void; repeatPhoto: () => void; completePhoto: () => void };
const Context = createContext<LearningContext | null>(null);
export function LearningProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [state, setState] = useState(INITIAL_STATE);
  const [activity, selectActivity] = useState('peso');
  const [orbital, setOrbital] = useState(INITIAL_ORBITAL_STATE);
  const [coaster, setCoaster] = useState(INITIAL_COASTER_STATE);
  const [doppler, setDoppler] = useState(INITIAL_DOPPLER_STATE);
  const [relativity, setRelativity] = useState(INITIAL_RELATIVITY_STATE);
  const [photo, setPhoto] = useState(INITIAL_PHOTO_STATE);
  useEffect(() => {
    try { setProgress(parseProgress(localStorage.getItem(STORAGE_KEY))); } catch { setStorageError(true); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { setStorageError(true); }
  }, [progress, ready]);
  const complete = useCallback(() => { if (ready) setProgress(current => completeActivity(current)); }, [ready]);
  const completeCoaster = useCallback(() => { if (ready) setProgress(current => completeActivity(current, COASTER_ACTIVITY_ID)); }, [ready]);
  const completeDoppler = useCallback(() => { if (ready) setProgress(current => completeActivity(current, DOPPLER_ACTIVITY_ID)); }, [ready]);
  const completeRelativity = useCallback(() => { if (ready) setProgress(current => completeActivity(current, RELATIVITY_ACTIVITY_ID)); }, [ready]);
  const completePhoto = useCallback(() => { if (ready) setProgress(current => completeActivity(current, PHOTO_ACTIVITY_ID)); }, [ready]);
  return <Context.Provider value={{ progress, ready, storageError, state, update: patch => setState(current => ({ ...current, ...patch })), complete, repeat: () => setState(INITIAL_STATE), activity, selectActivity, orbital, updateOrbital: patch => setOrbital(current => ({ ...current, ...patch })), repeatOrbital: () => setOrbital(INITIAL_ORBITAL_STATE), coaster, updateCoaster: patch => setCoaster(current => ({ ...current, ...patch })), repeatCoaster: () => setCoaster(INITIAL_COASTER_STATE), completeCoaster, doppler, updateDoppler: patch => setDoppler(current => ({ ...current, ...patch })), repeatDoppler: () => setDoppler(INITIAL_DOPPLER_STATE), completeDoppler, relativity, updateRelativity: patch => setRelativity(current => ({ ...current, ...patch })), repeatRelativity: () => setRelativity(INITIAL_RELATIVITY_STATE), completeRelativity, photo, updatePhoto: patch => setPhoto(current => ({ ...current, ...patch })), repeatPhoto: () => setPhoto(INITIAL_PHOTO_STATE), completePhoto }}>{children}</Context.Provider>;
}
export function useLearning() {
  const context = useContext(Context);
  if (!context) throw new Error('LearningProvider is required');
  return context;
}
