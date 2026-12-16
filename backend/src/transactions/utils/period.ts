import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseUtcDate(value: string): Date {
  if (DATE_ONLY_PATTERN.test(value)) {
    return new Date(`${value}T00:00:00.000Z`);
  }
  return new Date(value);
}

export function parseEndDate(value: string): Date {
  if (DATE_ONLY_PATTERN.test(value)) {
    return new Date(`${value}T23:59:59.999Z`);
  }
  return new Date(value);
}

export function buildDateFilter(
  startDate?: string,
  endDate?: string,
): Prisma.DateTimeFilter | undefined {
  if (!startDate && !endDate) {
    return undefined;
  }

  const gte = startDate ? parseUtcDate(startDate) : undefined;
  const lte = endDate ? parseEndDate(endDate) : undefined;

  if (gte && lte && gte.getTime() > lte.getTime()) {
    throw new BadRequestException(
      'A data inicial deve ser anterior ou igual à data final.',
    );
  }

  return {
    ...(gte ? { gte } : {}),
    ...(lte ? { lte } : {}),
  };
}
