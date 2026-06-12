'use client'

// React Imports
import type { ReactNode } from 'react'
import { createContext, useMemo, useState, useRef, useEffect } from 'react'

// Type Imports
import type { Mode } from '@core/types'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Hook Imports
import { useObjectCookie } from '@core/hooks/useObjectCookie'

// Settings type
export type Settings = {
  mode?: Mode
}

// UpdateSettingsOptions type
type UpdateSettingsOptions = {
  updateCookie?: boolean
}

// SettingsContextProps type
type SettingsContextProps = {
  settings: Settings
  updateSettings: (settings: Partial<Settings>, options?: UpdateSettingsOptions) => void
  isSettingsChanged: boolean
  resetSettings: () => void
  updatePageSettings: (settings: Partial<Settings>) => () => void
}

type Props = {
  children: ReactNode
  settingsCookie: Settings | null
  mode?: Mode
}

// Initial Settings Context
export const SettingsContext = createContext<SettingsContextProps | null>(null)

// Settings Provider
export const SettingsProvider = (props: Props) => {
  // Initial Settings (defaults from themeConfig)
  const initialSettings: Settings = {
    mode: themeConfig.mode
  }

  // Resolve server-provided settings:
  // Priority: props.settingsCookie > props.mode > initialSettings
  const serverSettings = useMemo<Settings>(() => {
    const result: Settings = { ...initialSettings }

    if (props.mode) {
      result.mode = props.mode
    }

    if (props.settingsCookie && Object.keys(props.settingsCookie).length > 0) {
      Object.assign(result, props.settingsCookie)
    }

    return result
  }, [props.mode, props.settingsCookie])

  // Cookies (client-side)
  // Fallback to server-resolved settings if no client cookie exists
  const [settingsCookie, updateSettingsCookie] = useObjectCookie<Settings>(
    themeConfig.settingsCookieName,
    serverSettings
  )

  // State
  const [_settingsState, _updateSettingsState] = useState<Settings>(settingsCookie)

  // Ref to keep track of the latest settingsCookie for updatePageSettings cleanup
  const settingsCookieRef = useRef(settingsCookie)

  useEffect(() => {
    settingsCookieRef.current = settingsCookie
  }, [settingsCookie])

  const updateSettings = (settings: Partial<Settings>, options?: UpdateSettingsOptions) => {
    const { updateCookie = true } = options || {}

    _updateSettingsState(prev => {
      const newSettings = { ...prev, ...settings }

      // Update cookie if needed
      if (updateCookie) updateSettingsCookie(newSettings)

      return newSettings
    })
  }

  /**
   * Updates the settings for page with the provided settings object.
   * Updated settings won't be saved to cookie hence will be reverted once navigating away from the page.
   *
   * @param settings - The partial settings object containing the properties to update.
   * @returns A function to reset the page settings.
   *
   * @example
   * useEffect(() => {
   *     return updatePageSettings({ theme: 'dark' });
   * }, []);
   */
  const updatePageSettings = (settings: Partial<Settings>): (() => void) => {
    const pageSettings = { ...settings }

    updateSettings(pageSettings, { updateCookie: false })

    // Returns a function to reset the page settings
    return () => {
      const currentGlobalSettings = settingsCookieRef.current
      const restoredSettings: Partial<Settings> = {}

      Object.keys(pageSettings).forEach(key => {
        const settingKey = key as keyof Settings
        const globalValue = currentGlobalSettings[settingKey]

        restoredSettings[settingKey] = globalValue !== undefined ? globalValue : initialSettings[settingKey]
      })

      updateSettings(restoredSettings, { updateCookie: false })
    }
  }

  const resetSettings = () => {
    _updateSettingsState(initialSettings)
    updateSettingsCookie(initialSettings)
  }

  const isSettingsChanged = useMemo(
    () => JSON.stringify(initialSettings) !== JSON.stringify(_settingsState),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [_settingsState]
  )

  return (
    <SettingsContext.Provider
      value={{
        settings: _settingsState,
        updateSettings,
        isSettingsChanged,
        resetSettings,
        updatePageSettings
      }}
    >
      {props.children}
    </SettingsContext.Provider>
  )
}
