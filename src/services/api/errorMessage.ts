const GENERAL_MESSAGE = 'Something went wrong on our side. Please try again in a moment.';
const CHECK_DETAILS_MESSAGE = 'Some details are missing or not correct. Please check them and try again.';
const VAGUE = /highlighted fields/i;
const TECHNICAL = /^(invalid (input|option|key|element|union|string|number|url|iso)|too (small|big)|unrecognized|expected)/i;

export const OFFLINE_MESSAGE = 'We could not connect. Please check your internet and try again.';

export function friendlyMessage(message: unknown, details: Array<{ message: string }>): string {
  if (typeof message !== 'string' || !message) return GENERAL_MESSAGE;
  if (!VAGUE.test(message)) return message;
  return details.find((detail) => detail.message && !TECHNICAL.test(detail.message))?.message ?? CHECK_DETAILS_MESSAGE;
}
