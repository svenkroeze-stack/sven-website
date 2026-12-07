/** Joins class names and skips anything that is false or empty. */
export const cn = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");
