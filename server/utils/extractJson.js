export function extractJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error("No valid JSON found in AI response");
  }

  return JSON.parse(match[0]);
}
