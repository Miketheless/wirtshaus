const toNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const RESERVATION_DURATION_HOURS = toNumber(
  process.env.NEXT_PUBLIC_RESERVATION_DURATION_HOURS ??
    process.env.RESERVATION_DURATION_HOURS,
  2
);

export const OPENING_HOUR = toNumber(
  process.env.NEXT_PUBLIC_OPENING_HOUR ?? process.env.OPENING_HOUR,
  11
);

export const CLOSING_HOUR = toNumber(
  process.env.NEXT_PUBLIC_CLOSING_HOUR ?? process.env.CLOSING_HOUR,
  23
);
