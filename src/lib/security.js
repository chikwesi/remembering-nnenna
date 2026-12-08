const MAX_NAME = 80;
const MAX_RELATIONSHIP = 80;
const MAX_MESSAGE = 1200;

export function cleanText(value, maxLength) {
  return String(value ?? '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function validateTribute(values) {
  const name = cleanText(values.name, MAX_NAME);
  const relationship = cleanText(values.relationship, MAX_RELATIONSHIP);
  const message = cleanText(values.message, MAX_MESSAGE);
  if (name.length < 1) return { error: 'Please add your name.' };
  if (message.length < 2) return { error: 'Please write a little more in your tribute.' };
  return { value: { name, relationship, message } };
}

export function looksLikeSpam(values, startedAt) {
  return Boolean(values.website) || Date.now() - startedAt < 1500;
}
