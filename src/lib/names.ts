// Accents and diaereses, except the tilde of "ñ", which makes it a different letter.
const IGNORED_MARKS = /(?<!n)\u0303|[\u0300-\u0302\u0304-\u036f]/g;

/** The name as it is stored and shown: trimmed and without repeated spaces. */
export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

/** The value that decides whether two names are the same. See decisiones/009. */
export function toNameKey(name: string): string {
  return cleanName(name).normalize("NFD").toLowerCase().replace(IGNORED_MARKS, "").normalize("NFC");
}
