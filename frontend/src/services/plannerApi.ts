import type { PlannerState } from '../types/board';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Planner API error ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function loadPlannerState(): Promise<PlannerState> {
  return request<PlannerState>('/state');
}

export function savePlannerState(state: PlannerState): Promise<PlannerState> {
  return request<PlannerState>('/state', {
    method: 'PUT',
    body: JSON.stringify(state),
  });
}
