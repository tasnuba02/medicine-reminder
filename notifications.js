// Thin wrapper around the Browser Notification API.
// Falls back silently (with a console note) if the user hasn't granted
// permission or the browser doesn't support notifications.

export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function getNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported'
  return Notification.permission
}

export async function requestNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  if (Notification.permission === 'denied') return 'denied'
  const result = await Notification.requestPermission()
  return result
}

/**
 * Fire a browser notification. Falls back to nothing (no crash) if
 * permission isn't granted — the in-app dose card still shows the
 * reminder either way.
 */
export function sendNotification(title, options = {}) {
  if (!isNotificationSupported()) return null
  if (Notification.permission !== 'granted') return null
  try {
    const notification = new Notification(title, {
      icon: '/pill-icon.svg',
      badge: '/pill-icon.svg',
      ...options,
    })
    return notification
  } catch (err) {
    console.warn('[MediPulse] Could not show notification:', err)
    return null
  }
}
