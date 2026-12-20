import { fetchAuthSession } from 'aws-amplify/auth';
import type { Table } from './seat';

// Paste the Invoke URL of your API Gateway here (no slash at the end)
export const API_URL = 'https://mrgw895gpb.execute-api.ap-southeast-2.amazonaws.com'; // looks like https://abc123.execute-api.ap-southeast-2.amazonaws.com

export const apiConfigured = !API_URL.startsWith('PASTE');

export type SeatMatch = { family: string; table: number; from: number; to: number };

async function hostHeaders(): Promise<Record<string, string>> {
  const session = await fetchAuthSession();
  const token = session.tokens?.idToken?.toString();
  if (!token) throw new Error('Please sign in again.');
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

// public: a guest looks up their seat
export async function searchSeat(name: string): Promise<SeatMatch[]> {
  const res = await fetch(`${API_URL}/seat?name=${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error('Search failed');
  return (await res.json()).matches;
}

// host only
export async function loadPlan(): Promise<Table[] | null> {
  const res = await fetch(`${API_URL}/plan`, { headers: await hostHeaders() });
  if (!res.ok) throw new Error(`Could not load the saved plan (${res.status})`);
  return (await res.json()).tables;
}

// host only
export async function savePlan(tables: Table[]): Promise<void> {
  const res = await fetch(`${API_URL}/plan`, {
    method: 'PUT',
    headers: await hostHeaders(),
    body: JSON.stringify({ tables }),
  });
  if (!res.ok) throw new Error(`Could not save the plan (${res.status})`);
}
export type NotifyResult = {
  // test mode
  sms?: { ok: boolean; messageId?: string; reason?: string };
  email?: { ok: boolean; reason?: string };
  // send mode
  sent?: number;
  skipped?: { family: string; reason: string }[];
  failed?: { family: string; reason: string }[];
};

// host only
export async function sendNotify(
  body: { mode: 'test'; to: string } | { mode: 'send'; keys?: string[] },
): Promise<NotifyResult> {
  const res = await fetch(`${API_URL}/notify`, {
    method: 'POST',
    headers: await hostHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).error ?? ''; } catch { /* ignore */ }
    throw new Error(detail || `Notification request failed (${res.status})`);
  }
  return res.json();
}