import 'server-only'

// Next Imports
import { cookies } from 'next/headers'

// Type Imports
import type { Settings } from '@core/contexts/settingsContext'
import type { SystemMode } from '@core/types'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Util Imports
import { safeJsonParse } from '@core/utils/helpers'

export const getSettingsFromCookie = (): Settings => {
  const cookieStore = cookies()
  const cookieName = themeConfig.settingsCookieName
  const cookieValue = cookieStore.get(cookieName)?.value

  return safeJsonParse<Settings>(cookieValue, {})
}

export const getMode = () => {
  const settingsCookie = getSettingsFromCookie()

  const _mode = settingsCookie.mode ?? themeConfig.mode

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
