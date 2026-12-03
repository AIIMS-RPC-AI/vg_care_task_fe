/** "4 Dec 2026" from a calendar date ("YYYY-MM-DD") or a timestamp, in the user's language. */
export function formatDate(value: string, locale: string): string {
  // A bare date is parsed as local noon so it never shifts to the previous day.
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return date.toLocaleDateString(locale, { dateStyle: "medium" });
}
