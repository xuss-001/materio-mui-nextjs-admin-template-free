'use client'
import { createContext, useMemo, useState, useRef, useEffect } from 'react'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Hook Imports
import { useObjectCookie } from '@core/hooks/useObjectCookie'

// Initial Settings Context
export const SettingsContext = createContext(null)

// Settings Provider
export const SettingsProvider = props => {
  // Initial Settings
  const initialSettings = {
    mode: themeConfig.mode
  }

  const updatedInitialSettings = {
    ...initialSettings,
    mode: props.mode || themeConfig.mode
  }

  // Cookies
  const [settingsCookie, updateSettingsCookie] = useObjectCookie(
    themeConfig.settingsCookieName,
    JSON.stringify(props.settingsCookie) !== '{}' ? props.settingsCookie : updatedInitialSettings
  )

  // State
  const [_settingsState, _updateSettingsState] = useState(
    JSON.stringify(settingsCookie) !== '{}' ? settingsCookie : updatedInitialSettings
  )

  // Ref to keep track of the latest settingsCookie for updatePageSettings cleanup
  const settingsCookieRef = useRef(settingsCookie)

  useEffect(() => {
    settingsCookieRef.current = settingsCookie
  }, [settingsCookie])

  const updateSettings = (settings, options) => {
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
  const updatePageSettings = settings => {
    const pageSettings = { ...settings }

    updateSettings(pageSettings, { updateCookie: false })

    // Returns a function to reset the page settings
    return () => {
      const currentGlobalSettings = settingsCookieRef.current
      const restoredSettings = {}

      Object.keys(pageSettings).forEach(key => {
        if (key in currentGlobalSettings) {
          restoredSettings[key] = currentGlobalSettings[key]
        } else {
          restoredSettings[key] = initialSettings[key]
        }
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
