export const safeJsonParse = (str, fallback) => {
  if (str == null || str === '') return fallback

  try {
    return JSON.parse(str)
  } catch {
    return fallback
  }
}
