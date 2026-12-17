import {
  endOfDay,
  endOfMonth,
  endOfQuarter,
  format,
  getDaysInMonth,
  isValid,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfQuarter,
  subDays,
  subMonths,
  subYears,
} from 'date-fns';
import type { ReportFilter } from '@/components/admin/adminData';

export type ReportDateRange = {
  start: Date;
  end: Date;
  label: string;
};

export function resolveReportDateRange(
  period: ReportFilter['period'],
  startDate: string | null,
  endDate: string | null,
  specificPeriod: string | null,
  now = new Date(),
): ReportDateRange {
  if (period === 'custom') {
    if (!startDate || !endDate) {
      throw new Error('Choose both a start date and an end date.');
    }

    const start = parseISO(startDate);
    const end = parseISO(endDate);
    if (!isValid(start) || !isValid(end) || start > end) {
      throw new Error('Choose a valid date range with the start date before the end date.');
    }

    return {
      start: startOfDay(start),
      end: endOfDay(end),
      label: `${format(start, 'MMM d, yyyy')} – ${format(end, 'MMM d, yyyy')}`,
    };
  }

  if (period === 'specific') {
    if (!specificPeriod) {
      throw new Error('Choose a specific period.');
    }

    if (specificPeriod === 'last-month-but-one') {
      const start = startOfMonth(subMonths(now, 2));
      const end = endOfMonth(start);
      return {
        start,
        end,
        label: `Last month but one (${format(start, 'MMMM yyyy')})`,
      };
    }

    const quarterMatch = /^quarter-(\d)$/.exec(specificPeriod);
    if (quarterMatch) {
      const quarter = Number(quarterMatch[1]);
      if (quarter < 1 || quarter > 4) {
        throw new Error('Choose a valid quarter.');
      }

      const start = startOfQuarter(new Date(now.getFullYear(), (quarter - 1) * 3, 1));
      return {
        start,
        end: endOfQuarter(start),
        label: `Q${quarter} ${start.getFullYear()}`,
      };
    }

    const weekMatch = /^last-month-week-(\d)$/.exec(specificPeriod);
    if (weekMatch) {
      const week = Number(weekMatch[1]);
      const lastMonth = startOfMonth(subMonths(now, 1));
      const daysInLastMonth = getDaysInMonth(lastMonth);
      const firstDay = (week - 1) * 7 + 1;
      if (week < 1 || firstDay > daysInLastMonth) {
        throw new Error('Choose a valid week of last month.');
      }

      const start = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), firstDay);
      const end = new Date(
        lastMonth.getFullYear(),
        lastMonth.getMonth(),
        Math.min(firstDay + 6, daysInLastMonth),
      );
      return {
        start: startOfDay(start),
        end: endOfDay(end),
        label: `Week ${week} of last month (${format(lastMonth, 'MMMM yyyy')})`,
      };
    }

    throw new Error('Choose a supported specific period.');
  }

  const duration = {
    '1week': { start: subDays(now, 7), label: 'Last 7 days' },
    '1month': { start: subMonths(now, 1), label: 'Last month' },
    '1quarter': { start: subMonths(now, 3), label: 'Last 3 months' },
    halfyear: { start: subMonths(now, 6), label: 'Last 6 months' },
    '1year': { start: subYears(now, 1), label: 'Last 12 months' },
  }[period];

  return {
    start: duration.start,
    end: now,
    label: duration.label,
  };
}
