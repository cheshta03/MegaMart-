import type { CardToken } from '../types.ts';

/**
 * Validates card number using the Luhn checksum algorithm inside browser memory.
 * Raw card digits are never sent over the network or persisted.
 */
export function validateLuhn(rawNumber: string): boolean {
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function detectCardBrand(rawNumber: string): CardToken['brand'] {
  const digits = rawNumber.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^6(?:011|5)/.test(digits)) return 'Discover';
  return 'Card';
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function validateExpiry(mmYy: string): { valid: boolean; month: string; year: string } {
  const match = mmYy.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return { valid: false, month: '', year: '' };
  const month = parseInt(match[1], 10);
  const yearShort = parseInt(match[2], 10);
  if (month < 1 || month > 12) return { valid: false, month: '', year: '' };
  const fullYear = 2000 + yearShort;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (fullYear < currentYear || (fullYear === currentYear && month < currentMonth)) {
    return { valid: false, month: '', year: '' };
  }
  return { valid: true, month: match[1], year: String(fullYear) };
}

export function validateUpiId(upiId: string): boolean {
  return /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/.test(upiId.trim());
}

/**
 * Simulates a PCI-compliant client-side payment vault tokenization.
 * Only masked metadata leaves the browser.
 */
export function tokenizeCardLocally(params: {
  cardNumber: string;
  expiry: string;
  cvv: string;
  cardholderName: string;
}): CardToken {
  const digits = params.cardNumber.replace(/\D/g, '');
  const brand = detectCardBrand(digits);
  const exp = validateExpiry(params.expiry);
  const randomBytes = new Uint8Array(8);
  crypto.getRandomValues(randomBytes);
  const suffix = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return {
    tokenId: `tok_kva_${suffix}`,
    brand,
    last4: digits.slice(-4),
    expMonth: exp.month,
    expYear: exp.year,
    cardholderName: params.cardholderName.trim().slice(0, 80),
  };
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}
