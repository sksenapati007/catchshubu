// Speech output voice choice. Browsers do not report a voice's gender,
// so this matches the names of known voices.
const MALE = /\b(prabhat|ravi|rishi|hemant|male)\b/i
const FEMALE = /\b(neerja|heera|veena|isha|aditi|raveena|kajal|female)\b/i

export function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const indian = voices.filter(v => v.lang.replace('_', '-').toLowerCase() === 'en-in')
  return (
    indian.find(v => MALE.test(v.name) && !FEMALE.test(v.name)) ??
    indian.find(v => !FEMALE.test(v.name)) ??
    indian[0] ??
    voices.find(v => v.lang.toLowerCase().startsWith('en') && MALE.test(v.name) && !FEMALE.test(v.name))
  )
}
