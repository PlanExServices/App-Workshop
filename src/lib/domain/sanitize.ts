/**
 * Kid-input hygiene: normalize free text so it is safe to store and display.
 * - Unicode NFC normalize
 * - strip control/invisible characters
 * - collapse whitespace
 * - trim and cap length
 */
export function normalizeKidText(input: string, maxLen: number): string {
  return input
    .normalize('NFC')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Typing-safe variant for controlled inputs: identical hygiene, but KEEPS a
 * single trailing space so the space bar advances the cursor while typing
 * (the strict trim above would swallow it and glue the next word on).
 * Final answers are trimmed at save time.
 */
export function normalizeKidTextLive(input: string, maxLen: number): string {
  const cleaned = input
    .normalize('NFC')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, ' ')
    .replace(/\s+/g, ' ');
  // trim only the leading edge; preserve one trailing space
  return cleaned.replace(/^\s+/, '').slice(0, Math.max(maxLen, 0));
}
