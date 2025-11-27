import {
  addMinutes,
  differenceInMinutes,
  endOfDay,
  format,
  isAfter,
  isBefore,
  setHours,
  setMilliseconds,
  setMinutes,
  setSeconds,
  startOfDay,
} from "date-fns";
import { de } from "date-fns/locale";
import {
  CLOSING_HOUR,
  OPENING_HOUR,
  RESERVATION_DURATION_MINUTES,
  SLOT_INTERVAL_MINUTES,
} from "./config";

export const SLOT_FORMAT = "HH:mm";

export const buildDateTime = (date: string, time: string) => {
  return new Date(`${date}T${time}:00`);
};

export const addReservationDuration = (start: Date) =>
  addMinutes(start, RESERVATION_DURATION_MINUTES);

export const isWithinOpeningHours = (start: Date, end: Date) => {
  const opening = setMinutes(setHours(startOfDay(start), OPENING_HOUR), 0);
  const closing = setMinutes(setHours(startOfDay(start), CLOSING_HOUR), 0);
  return !isBefore(start, opening) && !isAfter(end, closing);
};

export const overlaps = (startA: Date, endA: Date, startB: Date, endB: Date) =>
  startA < endB && endA > startB;

export const getDayWindow = (date: Date) => ({
  start: startOfDay(date),
  end: endOfDay(date),
});

export const generateTimeSlots = () => {
  const slots: string[] = [];
  const start = setMinutes(setHours(new Date(), OPENING_HOUR), 0);
  const end = setMinutes(setHours(new Date(), CLOSING_HOUR), 0);
  let current = start;
  while (!isAfter(current, addMinutes(end, -RESERVATION_DURATION_MINUTES))) {
    slots.push(format(current, SLOT_FORMAT));
    current = addMinutes(current, SLOT_INTERVAL_MINUTES);
  }
  return slots;
};

export const normalizeMinutes = (date: Date) =>
  setMilliseconds(setSeconds(date, 0), 0);

export const describeDate = (date: Date) => format(date, "EEEE, dd. MMMM yyyy", { locale: de });
export const describeTime = (date: Date) => format(date, "HH:mm", { locale: de });

export const minutesBetween = (start: Date, end: Date) =>
  differenceInMinutes(normalizeMinutes(end), normalizeMinutes(start));
