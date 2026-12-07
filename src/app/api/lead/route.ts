import { NextRequest, NextResponse } from 'next/server';
import { validateBrandAudit } from '@/lib/utils/brandAudit';
import { validateEnquiry } from '@/lib/utils/enquiry';

type LeadType = 'audit' | 'enquiry' | 'brief';

interface LeadPayload {
  type?: LeadType;
  companyWebsite?: string;
  handle?: string;
  contact?: string;
  name?: string;
  brand?: string;
  plan?: string;
  scopes?: string[];
  notes?: string;
}

const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  if (rateBucket.size > 500) {
    for (const [k, entry] of rateBucket) {
      if (entry.resetAt <= now) rateBucket.delete(k);
    }
  }
  const existing = rateBucket.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    rateBucket.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  existing.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests in a short window. Please wait a minute and try again.' },
      { status: 429 },
    );
  }

  let body: LeadPayload;
  try {
    body = (await req.json()) as LeadPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request format.' },
      { status: 400 },
    );
  }

  // Honeypot field silently accepts automated bot submissions without relaying.
  if (body.companyWebsite && body.companyWebsite.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      message: 'Submission received.',
    });
  }

  const leadType = body.type;
  let validatedMessage = '';

  if (leadType === 'audit') {
    const res = validateBrandAudit({
      pageHandle: body.handle || '',
      contact: body.contact || '',
    });
    if (!res.valid) {
      return NextResponse.json(
        { ok: false, error: res.error || 'Please check your page handle and contact info.' },
        { status: 400 },
      );
    }
    validatedMessage = `Audit requested for ${res.normalizedHandle}. Our strategists at Kyron Productions will review your content, profile, and competition and send honest notes to ${res.normalizedContact} within 24 hours — no pitch attached.`;
  } else if (leadType === 'enquiry') {
    const res = validateEnquiry({
      name: body.name || '',
      contact: body.contact || '',
      brand: body.brand || '',
      plan: body.plan || '',
      scopes: Array.isArray(body.scopes) ? body.scopes : [],
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: res.error }, { status: 400 });
    }
    validatedMessage = res.message;
  } else if (leadType === 'brief') {
    const cleanBrand = String(body.brand || '').trim();
    const cleanPlan = String(body.plan || '').trim() || 'Growth (Most Booked)';
    const cleanScopes = Array.isArray(body.scopes) ? body.scopes.filter(Boolean) : [];
    if (!cleanBrand) {
      return NextResponse.json(
        { ok: false, error: 'Please enter your brand or company name.' },
        { status: 400 },
      );
    }
    validatedMessage = `Brief received for ${cleanBrand} — ${cleanPlan}${cleanScopes.length ? ` (${cleanScopes.join(', ')})` : ''}. Kyron Productions (Bhilai · Raipur) will follow up shortly.`;
  } else {
    return NextResponse.json(
      { ok: false, error: 'Unsupported lead type.' },
      { status: 400 },
    );
  }

  const webhookUrl = process.env.LEAD_WEBHOOK_URL?.trim();
  if (webhookUrl && /^https?:\/\//i.test(webhookUrl)) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'kyron-productions-web',
          submittedAt: new Date().toISOString(),
          ...body,
          companyWebsite: undefined,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
    } catch (err) {
      console.warn('Lead webhook delivery failed:', err);
    }
  }

  return NextResponse.json({
    ok: true,
    leadId: `kp_${Date.now().toString(36)}`,
    message: validatedMessage,
  });
}
