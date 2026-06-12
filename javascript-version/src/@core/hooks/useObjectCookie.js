// React Imports
import { useMemo } from 'react'

// Third-party Imports
import { useCookie } from 'react-use'

const safeJsonParse = (str, fallback) => {
  if (!str) return fallback

  try {
    return JSON.parse(str)
  } catch {
    return fallback
  }
}

export const useObjectCookie = (key, fallback) => {
  // Hooks
  const [valStr, updateCookie] = useCookie(key)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => safeJsonParse(valStr, fallback), [valStr])

  const updateValue = newVal => {
    updateCookie(JSON.stringify(newVal))
  }

  return [value, updateValue]
}
