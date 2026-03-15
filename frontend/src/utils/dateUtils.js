export const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

export const MONTH_SHORT = [
  'Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec',
];

export const DAY_SHORT = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
export const DAY_FULL  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

/** Format a Date to "YYYY-MM-DD" */
export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parse "YYYY-MM-DD" to a local Date */
export function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Get today as a plain Date (no time) */
export function today() {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

/** Get the Monday of the week containing `date` */
export function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/** Get all 7 days (Mon–Sun) for a week whose Monday is `monday` */
export function getDaysInWeek(monday) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

/**
 * Get all weeks (as Monday Date objects) that overlap with the given month.
 * A week is included if its Monday falls in/before the last day AND
 * its Sunday falls in/after the first day.
 */
export function getWeeksInMonth(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const lastDay  = new Date(year, month, 0);

  const firstMonday = getMondayOfWeek(firstDay);
  const weeks = [];
  let cur = new Date(firstMonday);

  while (cur <= lastDay) {
    weeks.push(new Date(cur));
    cur.setDate(cur.getDate() + 7);
  }
  return weeks;
}

/** "Jan 1 – Jan 7" label for a week */
export function getWeekLabel(monday) {
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  const m1 = MONTH_SHORT[monday.getMonth()];
  const m2 = MONTH_SHORT[sunday.getMonth()];
  return `${m1} ${monday.getDate()} – ${m2} ${sunday.getDate()}`;
}

/** True if date falls in the given year + month (1-indexed) */
export function dateInMonth(date, year, month) {
  return date.getFullYear() === year && date.getMonth() + 1 === month;
}

/** True if two Date objects represent the same calendar day */
export function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth()    === b.getMonth()    &&
    a.getDate()     === b.getDate()
  );
}

/** "Monday, January 1 2024" */
export function formatLongDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  });
}
