import 'server-only'

// Next Imports
import { cookies } from 'next/headers'

// Type Imports
import type { Settings } from '@core/contexts/settingsContext'
import type { SystemMode } from '@core/types'

// Config Imports
import themeConfig from '@configs/themeConfig'

const safeJsonParse = <T>(str: string | undefined, fallback: T): T => {
  if (!str) return fallback

  try {
    return JSON.parse(str) as T
  } catch {
    return fallback
  }
}

export const getSettingsFromCookie = (): Settings => {
  const cookieStore = cookies()
  const cookieName = themeConfig.settingsCookieName
  const cookieValue = cookieStore.get(cookieName)?.value

  return safeJsonParse<Settings>(cookieValue, {})
}

export const getMode = () => {
  const settingsCookie = getSettingsFromCookie()

  const _mode = settingsCookie.mode || themeConfig.mode

  return _mode
}

export const getSystemMode = (): SystemMode => {
  const mode = getMode()

  return mode
}

export const getServerMode = () => {
  const mode = getMode()

  return mode
}
