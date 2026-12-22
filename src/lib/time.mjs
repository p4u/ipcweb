// "7:00 pm", "19:00", "9 AM" -> [hours, minutes]
export function parseClock(value) {
  const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*$/i.exec(value);
  const h = m && Number(m[1]);
  const min = m && Number(m[2] ?? 0);
  if (!m || min > 59 || (m[3] ? h < 1 || h > 12 : h > 23 || !m[2])) {
    throw new Error(`"${value}" is not a time. Write it like "9:00 am" or "19:00".`);
  }
  if (!m[3]) return [h, min];
  return [(h % 12) + (m[3].toLowerCase() === 'pm' ? 12 : 0), min];
}

function offsetMs(utc, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(utc).map((p) => [p.type, Number(p.value)]),
  );
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - utc.getTime();
}

// Turns a calendar day plus a wall-clock time in `timeZone` into an instant.
export function toInstant(day, clock, timeZone) {
  const [h, m] = parseClock(clock);
  const wall = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h, m);
  const guess = wall - offsetMs(new Date(wall), timeZone);
  // Second pass: the first offset may be from the other side of a clock change.
  return new Date(wall - offsetMs(new Date(guess), timeZone));
}
