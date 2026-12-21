// Dates → months on a Jan 2026 – Feb 2027 axis, for the month chart.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const AXIS_START_YEAR = 2026;

export const AXIS = Array.from({ length: 14 }, (_, i) => ({
  label: MONTHS[i % 12],
  year: AXIS_START_YEAR + Math.floor(i / 12),
}));

/** Year of a date: the last 4-digit number in it ('18–23 Feb 2027' → 2027). */
export const yearOf = (date) => Number(date.match(/\d{4}/g)?.pop() ?? AXIS_START_YEAR);

/** First and last month of a date on the axis: 'Apr – Aug 2026' → [3, 7]. */
export const monthSpan = (date) => {
  const year = yearOf(date);
  const found = date.match(/Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/g) ?? ['Jan'];
  const at = (m) => (year - AXIS_START_YEAR) * 12 + MONTHS.indexOf(m);
  return [at(found[0]), at(found[found.length - 1])];
};

/** This month on the axis, or null outside it. */
export const nowIndex = () => {
  const d = new Date();
  const i = (d.getFullYear() - AXIS_START_YEAR) * 12 + d.getMonth();
  return i >= 0 && i < AXIS.length ? i : null;
};

export const axisColumns = { gridTemplateColumns: `repeat(${AXIS.length}, minmax(0, 1fr))` };
