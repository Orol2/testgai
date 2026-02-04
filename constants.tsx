
import { AssetType } from './types';

export const ASSET_ICONS: Record<AssetType, string> = {
  home: '🏠',
  apartment: '🏢',
  car: '🚗',
  land: '🏞️',
  custom: '💎'
};

export const DEFAULT_HOUSEHOLD = {
  currency_primary: 'UZS' as const,
  currency_secondary: 'USD' as const,
  monthly_net_income_total: 10000000,
  expenses_mode: 'amount' as const,
  expenses_amount: 5000000,
  expenses_percent: 50,
  cash_reserve_start: 10000000
};

export const EXCHANGE_RATE_UZS_USD = 12800; // Mock rate for display
