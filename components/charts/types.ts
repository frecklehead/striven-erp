/** A single row plotted by the chart components. */
export type ChartDatum = Record<string, string | number>;

/** Values recharts may hand to tick/tooltip formatters. */
export type ChartValue = number | string | readonly (number | string)[] | undefined;
