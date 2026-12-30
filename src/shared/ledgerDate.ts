import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

// The API interprets calendar dates in Beijing time, independent of device zone.
export const ledgerTime = (value?: string | Date) => dayjs(value).utcOffset(480);
export const calendarDate = (value: string) => dayjs.utc(value);
export const dateFormat = "YYYY-MM-DD";
