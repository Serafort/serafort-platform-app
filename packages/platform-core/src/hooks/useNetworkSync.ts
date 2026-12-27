import { useEffect } from 'react'
import { onlineManager } from '@tanstack/react-query'
import { useNetwork } from '@serafort/platform-store'
import { refreshManager, replayOfflineQueue } from '@serafort/platform-store'

export const useNetworkSync = () => {
  const { setOnline, setOffline } = useNetwork()

  useEffect(() => {
    const handleOnline = () => {
      setOnline()
      onlineManager.setOnline(true)
      refreshManager.resume()
      replayOfflineQueue()
    }

    const handleOffline = () => {
      setOffline()
      onlineManager.setOnline(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Initial check
    if (window.navigator.onLine) {
      handleOnline()
    } else {
      handleOffline()
    }

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [setOnline, setOffline])
}
