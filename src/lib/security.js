export const MAX_NAME = 80;
export const MAX_RELATIONSHIP = 80;
export const MAX_MESSAGE = 5000;

function characterCount(value) {
  return Array.from(value).length;
}

function cleanText(value, allowLineBreaks = false) {
  const normalized = String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .trim();
  return normalized.replace(
    allowLineBreaks
      ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g
      : /[\u0000-\u001f\u007f-\u009f]/g,
    '',
  );
}

export function validateTribute(values) {
  const name = cleanText(values.name);
  const title = cleanText(values.title);
  if (characterCount(title) > 160) return { error: 'Your title must be 160 characters or fewer.' };
  const relationship = cleanText(values.relationship);
  const message = cleanText(values.message, true);
  if (characterCount(name) > MAX_NAME)
    return { error: `Your name must be ${MAX_NAME} characters or fewer.` };
  if (characterCount(relationship) > MAX_RELATIONSHIP)
    return { error: `Your relationship must be ${MAX_RELATIONSHIP} characters or fewer.` };
  if (characterCount(message) < 2)
    return { error: 'Please write at least 2 characters in your tribute.' };
  if (characterCount(message) > MAX_MESSAGE)
    return { error: `Your tribute must be ${MAX_MESSAGE} characters or fewer.` };
  const anonymous = values.anonymous === 'on';
  if (!anonymous && !name)
    return { error: 'Please add your name or choose to keep your tribute anonymous.' };
  return {
    value: {
      name: anonymous ? null : name,
      relationship: anonymous ? null : relationship || null,
      message,
      anonymous,
      ...(title ? { title } : {}),
    },
  };
}

export function looksLikeSpam(values, startedAt) {
  return Boolean(values.website) || Date.now() - startedAt < 1500;
}
