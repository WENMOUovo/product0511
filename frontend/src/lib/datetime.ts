export function parseApiDate(input: string): Date | null {
  if (!input) return null;
  const s = String(input).trim();
  if (!s) return null;

  // If timezone info exists, trust native parsing.
  // Examples: 2026-03-30T12:34:56.789Z, 2026-03-30T12:34:56+08:00
  const hasTimezone = /[zZ]$/.test(s) || /[+-]\d{2}:\d{2}$/.test(s);
  const normalized = hasTimezone ? s : `${s}Z`;

  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatTimeAgo(dateStr: string, locale: string = 'zh-CN'): string {
  const d = parseApiDate(dateStr);
  if (!d) return '';

  const diff = Date.now() - d.getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return '刚刚';
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}天前`;
  return d.toLocaleDateString(locale);
}

