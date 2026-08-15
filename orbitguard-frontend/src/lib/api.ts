import type { TrackedObject, ConjunctionEvent, ManeuverPlan } from '../types';

const API_BASE = 'http://localhost:8080/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  getObjects: () => fetchJson<TrackedObject[]>(`${API_BASE}/objects`),
  getObject: (id: number) => fetchJson<TrackedObject>(`${API_BASE}/objects/${id}`),
  getTrajectory: (id: number, hours = 1.5, stepMinutes = 1) =>
    fetchJson<number[][]>(`${API_BASE}/objects/${id}/trajectory?hours=${hours}&stepMinutes=${stepMinutes}`),
  ingestMock: () => fetchJson<any>(`${API_BASE}/ingest/mock`, { method: 'POST' }),
  getConjunctions: () => fetchJson<ConjunctionEvent[]>(`${API_BASE}/conjunctions`),
  getConjunction: (id: number) => fetchJson<ConjunctionEvent>(`${API_BASE}/conjunctions/${id}`),
  screenConjunctions: (windowHours = 72) =>
    fetchJson<ConjunctionEvent[]>(`${API_BASE}/conjunctions/screen?windowHours=${windowHours}`, { method: 'POST' }),
  getManeuvers: () => fetchJson<ManeuverPlan[]>(`${API_BASE}/maneuvers`),
  getManeuver: (id: number) => fetchJson<ManeuverPlan>(`${API_BASE}/maneuvers/${id}`),
  planManeuver: (conjunctionId: number) =>
    fetchJson<ManeuverPlan>(`${API_BASE}/maneuvers/plan/${conjunctionId}`, { method: 'POST' }),
  approveManeuver: (id: number) =>
    fetchJson<ManeuverPlan>(`${API_BASE}/maneuvers/${id}/approve`, { method: 'POST' }),
};
