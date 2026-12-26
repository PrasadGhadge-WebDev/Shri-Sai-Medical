/**
 * Formats 24-hour hour/minute values into a 12-hour label like "8:00 AM" or "10:30 PM".
 */
function formatTime12Hour(hour, minute) {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const displayMinute = String(minute).padStart(2, '0');
  return `${displayHour}:${displayMinute} ${period}`;
}

/**
 * Computes the current IST (Asia/Kolkata) hour and minute, with local-time fallback.
 */
function getCurrentIstMinutes(now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).formatToParts(now);

    const hourPart = parts.find((p) => p.type === 'hour')?.value;
    const minutePart = parts.find((p) => p.type === 'minute')?.value;
    const hour = Number(hourPart) % 24;
    const minute = Number(minutePart);

    if (!Number.isNaN(hour) && !Number.isNaN(minute)) {
      return hour * 60 + minute;
    }
  } catch {
    // Fallback to browser local time if Intl timeZone is unavailable
  }

  return now.getHours() * 60 + now.getMinutes();
}

/**
 * Returns live Open / Closed status derived dynamically from STORE_CONFIG.timings.
 *
 * @param {{ openHour: number, openMinute: number, closeHour: number, closeMinute: number }} timings
 * @param {Date} [now]
 * @returns {{ isOpen: boolean, label: string }}
 */
export function getStoreOpenStatus(timings, now = new Date()) {
  const openHour = timings?.openHour ?? 8;
  const openMinute = timings?.openMinute ?? 0;
  const closeHour = timings?.closeHour ?? 22;
  const closeMinute = timings?.closeMinute ?? 30;

  const openTotal = openHour * 60 + openMinute;
  const closeTotal = closeHour * 60 + closeMinute;
  const currentTotal = getCurrentIstMinutes(now);

  const isOpen = currentTotal >= openTotal && currentTotal < closeTotal;

  if (isOpen) {
    return {
      isOpen: true,
      label: `Open Now • Closes at ${formatTime12Hour(closeHour, closeMinute)}`,
    };
  }

  return {
    isOpen: false,
    label: `Closed • Opens at ${formatTime12Hour(openHour, openMinute)}`,
  };
}
