/** A lone message becomes the description, under a heading that says what happened. */
export function withHeading<T extends { description?: unknown }>(
  message: string,
  data: T | undefined,
  heading: string
): [string, T | { description: string }] {
  if (data?.description) return [message, data];
  return [heading, { ...data, description: message } as T];
}
