const MAN_WON_UNIT = 10_000;
const CHEON_WON_UNIT = 1_000;

export function formatCurrency(amount: number): string {
  return `${Math.round(amount).toLocaleString('ko-KR')}원`;
}

export function formatKoreanCompactCurrency(amount: number): string {
  const rounded = Math.round(amount);

  if (rounded >= MAN_WON_UNIT) {
    const man = Math.floor(rounded / MAN_WON_UNIT);
    const remainder = rounded % MAN_WON_UNIT;
    if (remainder === 0) {
      return `${man.toLocaleString('ko-KR')}만원`;
    }
    if (remainder % CHEON_WON_UNIT === 0) {
      return `${man.toLocaleString('ko-KR')}만 ${remainder / CHEON_WON_UNIT}천원`;
    }
    return formatCurrency(rounded);
  }

  if (rounded >= CHEON_WON_UNIT && rounded % CHEON_WON_UNIT === 0) {
    return `${(rounded / CHEON_WON_UNIT).toLocaleString('ko-KR')}천원`;
  }

  return formatCurrency(rounded);
}

export function formatPercent(rate: number): string {
  return `${rate.toFixed(rate % 1 === 0 ? 0 : 1)}%`;
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}
