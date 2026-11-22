export interface BrandAuditInput {
  pageHandle: string;
  contact: string;
  focus?: string;
}

export interface BrandAuditValidation {
  valid: boolean;
  error?: string;
  normalizedHandle?: string;
  normalizedContact?: string;
}

export const FREE_BRAND_AUDIT_COPY = {
  eyebrow: 'Complimentary Review · No Pitch Attached',
  title: 'Free Brand Audit',
  description:
    'Send us your page. You get honest feedback on content, profile and competition — no pitch attached.',
  ctaLabel: 'Request audit',
  pillars: [
    'Content & Reel Hooks',
    'Profile & Bio Positioning',
    'Local & Niche Competition',
  ],
} as const;

export function normalizeInstagramHandle(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Accept full instagram URL or @handle or bare handle
  const urlMatch = trimmed.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  if (urlMatch && urlMatch[1]) {
    return `@${urlMatch[1].replace(/^@+/, '')}`;
  }
  const clean = trimmed.replace(/^@+/, '').replace(/\s+/g, '');
  return clean ? `@${clean}` : '';
}

export function validateBrandAudit(input: BrandAuditInput): BrandAuditValidation {
  const handle = normalizeInstagramHandle(input.pageHandle || '');
  const contact = (input.contact || '').trim();

  if (!handle || handle.length < 3 || !/^@[A-Za-z0-9._]{2,40}$/.test(handle)) {
    return {
      valid: false,
      error: 'Please enter your Instagram handle (e.g. @yourbrand) or page link.',
    };
  }

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const digits = contact.replace(/\D/g, '');
  if (!isEmail && digits.length < 10) {
    return {
      valid: false,
      error: 'Please enter a valid email or 10-digit WhatsApp/phone number for your audit report.',
    };
  }

  return {
    valid: true,
    normalizedHandle: handle,
    normalizedContact: contact,
  };
}
