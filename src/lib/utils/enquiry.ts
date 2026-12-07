export interface EnquiryInput {
  name: string;
  contact: string;
  brand: string;
  plan: string;
  scopes: string[];
}

export function isValidContact(val: string): boolean {
  const s = val.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const digits = s.replace(/\D/g, '');
  return isEmail || digits.length >= 10;
}

export function validateEnquiry(
  input: EnquiryInput,
): { ok: true; message: string } | { ok: false; error: string } {
  const name = input.name.trim();
  const contact = input.contact.trim();
  const brand = input.brand.trim();
  if (!name || !brand) {
    return { ok: false, error: 'Please enter your name and brand or company name.' };
  }
  if (!isValidContact(contact)) {
    return {
      ok: false,
      error: 'Please enter a valid email address or 10-digit phone number.',
    };
  }
  const scopeText = input.scopes.length ? ` · ${input.scopes.join(', ')}` : '';
  return {
    ok: true,
    message: `Thank you, ${name}. Your enquiry for ${brand} (${input.plan}${scopeText}) has been logged — our Bhilai & Raipur team will reply to ${contact} within 24 hours.`,
  };
}
