export function safeJsonParse<T>(str: string | undefined | null, fallback: T): T

export function safeJsonParse<T>(str: string | undefined | null, fallback: T | null): T | null

export function safeJsonParse<T>(str: string | undefined | null, fallback: T | null): T | null {
  if (str == null || str === '') return fallback

  try {
    return JSON.parse(str) as T
  } catch {
    return fallback
  }
}
