/**
 * Converts Python for-loop syntax and symbols into natural spoken English for TTS.
 */
export function formatCodeForSpeech(text) {
  if (!text) return '';
  return String(text)
    .replace(/\bfor\s+(\w+)\s+in\s+range\(([^)]+)\)/g, 'for $1 in range $2')
    .replace(/\bin\s+range\(/g, 'in range ')
    .replace(/<=/g, ' is less than or equal to ')
    .replace(/>=/g, ' is greater than or equal to ')
    .replace(/!=/g, ' is not equal to ')
    .replace(/==/g, ' equals ')
    .replace(/\+=/g, ' increases by ')
    .replace(/-=/g, ' decreases by ')
    .replace(/</g, ' is less than ')
    .replace(/>/g, ' is greater than ')
    .replace(/=/g, ' becomes ')
    .replace(/print\(/g, 'print ')
    .replace(/[()[\]]/g, ' ')
    .replace(/:/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
