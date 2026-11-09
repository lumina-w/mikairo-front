import { db } from '@/shared/offline/db';

/** Device-only alert preferences (reported gap: the contract has no field for them). */
export type AlertPreference = 'phase_end' | 'weekly_report';

export async function getAlertPreference(key: AlertPreference): Promise<boolean> {
  const value = (await db.ui_state.get(`alert:${key}`))?.value;
  return value !== false;
}

export async function setAlertPreference(key: AlertPreference, enabled: boolean): Promise<void> {
  await db.ui_state.put({ key: `alert:${key}`, value: enabled });
}

export function permissionState(): NotificationPermission | 'unsupported' {
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
}

/**
 * Shows a local notification through the service worker registration so it
 * also works from the installed app (no server push in the MVP).
 */
export async function showLocalNotification(
  title: string,
  body: string,
  tag: string,
): Promise<void> {
  if (permissionState() !== 'granted') return;
  const registration =
    'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
  const options: NotificationOptions & { vibrate?: number[] } = {
    body,
    tag,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    vibrate: [120, 60, 120],
  };
  if (registration) await registration.showNotification(title, options);
  else new Notification(title, options);
}
