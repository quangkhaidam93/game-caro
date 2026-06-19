export const errorMessage = (err: unknown, fallback: string): string => {
  if (err instanceof Error && typeof err.message === 'string' && err.message.length > 0) {
    return err.message;
  }
  if (typeof err === 'string') return err;
  return fallback;
};
