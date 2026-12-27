// Prewritten answers used when the chat API is not configured or cannot be reached.
// Keep these in step with the bio the backend uses.

export const CONTACT_EMAIL = 'catchshubu@gmail.com'

export const SUGGESTED_QUESTIONS = [
  'What is Shubu’s current role?',
  'What has Shubu built with payments?',
  'What is Shubu’s tech stack?',
]

const UNKNOWN = `I don't know. You can email Shubu at ${CONTACT_EMAIL}.`

// First match wins, so the more specific topics come first.
const ANSWERS: { match: RegExp; answer: string }[] = [
  // Not covered by the bio: say so before a broader pattern below can answer.
  { match: /\b(salary|compensation|ctc|notice|visa|relocat\w*|available|availability)\b/i, answer: UNKNOWN },
  {
    match: /\b(payments?|gateways?|fintech|transactions?)\b/i,
    answer:
      'At Cakewalk, Shubu integrated more than five payment gateways on a platform handling 10,000 to 100,000 transactions a day.',
  },
  {
    match: /\b(side|personal|hobby) projects?\b/i,
    answer:
      'Side projects include NutrimentPWA, a diet tracker; FarmPlanner, for farm management; PawPal, a Scrum training MVP; a Flutter expense tracker; and a weather service.',
  },
  {
    match: /\b(skills?|stack|tech|technolog\w*|languages?|frameworks?|typescript|javascript|react|node(\.?js)?|databases?|rust)\b/i,
    answer:
      'Mainly TypeScript, with React and Next.js on the front end, Node.js and NestJS on the back end, and PostgreSQL, MongoDB and Redis for data.',
  },
  {
    match: /\b(education|degrees?|stud(y|ied)|university|college|certifi\w*|cspo|mba)\b/i,
    answer:
      'Shubu has a B.Tech in Computer Science and an MBA in HRM from Siksha O Anusandhan University, and is a Certified Scrum Product Owner.',
  },
  {
    match: /\b(contact|e-?mail|reach|linkedin|github|hire)\b/i,
    answer: `You can email Shubu at ${CONTACT_EMAIL}, or use the LinkedIn and GitHub links in the Contact section.`,
  },
  {
    match: /\b(built|build|achievements?|shipped|projects?)\b/i,
    answer:
      'At Cakewalk, Shubu has built payment integrations, real-time messaging, a sports bet validation engine and a browser-based VoIP dialer.',
  },
  {
    match: /\b(role|job|current\w*|experience|years|company|work\w*|who)\b/i,
    answer:
      'Shubu is a Senior Product Engineer at Cakewalk Information Technologies in Dubai, since September 2021, with more than six years of experience.',
  },
]

export function fallbackAnswer(question: string): string {
  return ANSWERS.find(({ match }) => match.test(question))?.answer ?? UNKNOWN
}
