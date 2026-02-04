
import { EXCHANGE_RATE_UZS_USD } from './constants';
import { Currency } from './types';

export const formatCurrency = (amount: number, currency: Currency = 'UZS') => {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount / EXCHANGE_RATE_UZS_USD);
  }
  
  return new Intl.NumberFormat('uz-UZ', {
    style: 'currency',
    currency: 'UZS',
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatPercent = (val: number) => `${val.toFixed(1)}%`;

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const deepClone = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

export const getSimulationDate = (monthIndex: number): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + monthIndex, 1);
};

export const formatSimulationMonth = (monthIndex: number): string => {
  const date = getSimulationDate(monthIndex);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export const dateToMonthIndex = (dateStr: string): number => {
  const selectedDate = new Date(dateStr + "-02"); // Add day to avoid timezone issues
  const now = new Date();
  const yearDiff = selectedDate.getFullYear() - now.getFullYear();
  const monthDiff = selectedDate.getMonth() - now.getMonth();
  return Math.max(0, yearDiff * 12 + monthDiff);
};

export const monthIndexToInputMonth = (monthIndex: number): string => {
  const date = getSimulationDate(monthIndex);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${date.getFullYear()}-${month}`;
};
