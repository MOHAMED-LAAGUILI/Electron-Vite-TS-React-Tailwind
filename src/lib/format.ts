const GIBIBYTE = 1024 ** 3;

/** Binary gigabytes, labelled the way Windows and most users write them. */
export function formatGigabytes(bytes: number, language: string): string {
   return new Intl.NumberFormat(language, { maximumFractionDigits: 1, style: "unit", unit: "gigabyte" }).format(bytes / GIBIBYTE);
}

export function formatPercent(ratio: number, language: string): string {
   return new Intl.NumberFormat(language, { maximumFractionDigits: 0, style: "percent" }).format(ratio);
}

export function formatDate(iso: string, language: string): string {
   return new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(new Date(iso));
}

/** Days, hours and minutes, for example "2d 3h 4m". */
export function formatUptime(totalSeconds: number, language: string): string {
   const minutes = Math.floor(totalSeconds / 60);
   return new Intl.DurationFormat(language, { minutesDisplay: "always", style: "narrow" }).format({
      days: Math.floor(minutes / 1440),
      hours: Math.floor(minutes / 60) % 24,
      minutes: minutes % 60,
   });
}

/** Minutes and seconds, for example "04:09", with hours in front once there are any: "1:04:09". */
export function formatClock(totalSeconds: number): string {
   const pad = (value: number) => String(value).padStart(2, "0");
   const hours = Math.floor(totalSeconds / 3600);
   const clock = `${pad(Math.floor(totalSeconds / 60) % 60)}:${pad(totalSeconds % 60)}`;
   return hours ? `${hours}:${clock}` : clock;
}
