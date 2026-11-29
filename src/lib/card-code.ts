/**
 * A short code for what a generator card shows, in the characters a shared link may carry. Used
 * by the generators whose cards depend on each other, where a seed has to name the card itself.
 */
export function code(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
