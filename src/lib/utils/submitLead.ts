export interface LeadSubmissionResponse {
  ok: boolean;
  message?: string;
  error?: string;
  leadId?: string;
}

export async function submitStudioLead(
  payload: Record<string, unknown>,
  fallbackMessage: string,
): Promise<{ ok: true; message: string } | { ok: false; error: string }> {
  try {
    const resp = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await resp.json().catch(() => null)) as LeadSubmissionResponse | null;
    if (resp.ok && data?.ok) {
      return { ok: true, message: data.message || fallbackMessage };
    }
    if (resp.status === 400 || resp.status === 429) {
      return {
        ok: false,
        error: data?.error || 'Please review your details and try again.',
      };
    }
  } catch {
    // Graceful static/offline fallback to client validation confirmation
  }

  return { ok: true, message: fallbackMessage };
}
