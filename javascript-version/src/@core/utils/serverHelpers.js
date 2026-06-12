import 'server-only'

// Next Imports
import { cookies } from 'next/headers'

// Config Imports
import themeConfig from '@configs/themeConfig'

const safeJsonParse = (str, fallback) => {
  if (!str) return fallback

  try {
    return JSON.parse(str)
  } catch {
    return fallback
  }
}

export const getSettingsFromCookie = () => {
  const cookieStore = cookies()
  const cookieName = themeConfig.settingsCookieName
  const cookieValue = cookieStore.get(cookieName)?.value

  return safeJsonParse(cookieValue, {})
}

export const getMode = () => {
  const settingsCookie = getSettingsFromCookie()

  const _mode = settingsCookie.mode || themeConfig.mode

  return _mode
}

export const getSystemMode = () => {
  const mode = getMode()

  return mode
}

export const getServerMode = () => {
  const mode = getMode()

  return mode
}
