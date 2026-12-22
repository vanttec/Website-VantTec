/** Splits an area into the chain, the interchangeable options and their numbers. */
export const splitArea = ({ components, stats = [] }) => ({
  chain: components.filter((c) => !c.slot),
  options: components.filter((c) => c.slot),
  statsOf: (item) => stats.filter((s) => s.component === item.title),
  baseStats: stats.filter((s) => !components.some((c) => c.title === s.component)),
});
