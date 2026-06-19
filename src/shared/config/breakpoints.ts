export const bp = {
  sm: 480,
  md: 768,
  lg: 1024,
} as const;

export type Breakpoint = keyof typeof bp;
