const CLIENT_OPENING = Number(process.env.NEXT_PUBLIC_OPENING_HOUR ?? process.env.OPENING_HOUR ?? 11);
const CLIENT_CLOSING = Number(process.env.NEXT_PUBLIC_CLOSING_HOUR ?? process.env.CLOSING_HOUR ?? 23);
const CLIENT_INTERVAL = Number(process.env.NEXT_PUBLIC_TIME_SLOT_MINUTES ?? process.env.TIME_SLOT_MINUTES ?? 30);
const DURATION_MINUTES = 120;

export const getTimeSlotConfig = () => ({
  openingHour: CLIENT_OPENING,
  closingHour: CLIENT_CLOSING,
  intervalMinutes: CLIENT_INTERVAL,
  durationMinutes: DURATION_MINUTES,
});

export const buildTimeSlots = () => {
  const { openingHour, closingHour, intervalMinutes, durationMinutes } = getTimeSlotConfig();
  const slots: string[] = [];
  const cursor = new Date();
  cursor.setHours(openingHour, 0, 0, 0);
  const latestStartHour = closingHour - durationMinutes / 60;

  while (
    cursor.getHours() < latestStartHour ||
    (cursor.getHours() === latestStartHour && cursor.getMinutes() === 0)
  ) {
    const hour = String(cursor.getHours()).padStart(2, "0");
    const minute = String(cursor.getMinutes()).padStart(2, "0");
    slots.push(`${hour}:${minute}`);
    cursor.setMinutes(cursor.getMinutes() + intervalMinutes);
  }

  return slots;
};

export const getDefaultTimeSlot = () => buildTimeSlots()[0] ?? "18:00";
