export interface TourDate {
  id: string;
  day: string;
  month: string;
  year: string;
  time: string;
  city: string;
  venue: string;
  eventTitle: string;
  format: string;
  access: string;
  address: string;
  notes: string;
  completed: boolean;
}

export function isTourDate(value: unknown): value is TourDate {
  if (typeof value !== 'object' || value === null) return false;
  const concert = value as Record<string, unknown>;
  const stringFields = [
    'id',
    'day',
    'month',
    'year',
    'time',
    'city',
    'venue',
    'eventTitle',
    'format',
    'access',
    'address',
    'notes',
  ];

  return (
    stringFields.every((field) => typeof concert[field] === 'string') &&
    typeof concert.completed === 'boolean'
  );
}

export function isTourDateList(value: unknown): value is TourDate[] {
  return Array.isArray(value) && value.every(isTourDate);
}
