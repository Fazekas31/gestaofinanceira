const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(value: number): string {
  return brlFormatter.format(value);
}

export function formatDateBR(isoDate: string): string {
  const datePart = isoDate.slice(0, 10);
  const [year, month, day] = datePart.split('-');
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${day}/${month}/${year}`;
}

export function toDateInputValue(isoDate: string): string {
  return isoDate.slice(0, 10);
}

const COMPLETE_DATE_PATTERN = /^[1-9]\d{3}-\d{2}-\d{2}$/;

export function sanitizePeriodFilters(
  startDate?: string,
  endDate?: string,
): { startDate?: string; endDate?: string } {
  const validStart =
    startDate && COMPLETE_DATE_PATTERN.test(startDate) ? startDate : undefined;
  const validEnd =
    endDate && COMPLETE_DATE_PATTERN.test(endDate) ? endDate : undefined;

  if (validStart && validEnd && validStart > validEnd) {
    return { startDate: validStart };
  }

  return {
    ...(validStart ? { startDate: validStart } : {}),
    ...(validEnd ? { endDate: validEnd } : {}),
  };
}
