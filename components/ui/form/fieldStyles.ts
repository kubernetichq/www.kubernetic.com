/*
  The trial form's fields on the dark site (K-273): the site's surfaces and
  hairlines, the accent on focus, errors in red. One place, so the inputs and
  selects stay alike.
*/
export const LABEL = "pt-4 block text-sm font-medium text-ink"
export const REQUIRED = "text-red-400"
export const CONTROL = "w-full mt-1.5 h-10 rounded-lg border bg-ground px-3 text-sm text-ink placeholder:text-muted/60 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30"
export const controlBorder = (invalid: boolean) => invalid ? "border-red-500/70" : "border-line hover:border-white/25"
export const ERROR = "pt-1.5 text-sm text-red-400"
export const DESCRIPTION = "text-xs text-muted"
export const INFO = "rounded-sm bg-white/10 text-ink"
