
export type Currency = 'UZS' | 'USD';
export type ExpensesMode = 'amount' | 'percent';
// Added missing Language type export
export type Language = 'EN' | 'UZ';

export interface Household {
  currency_primary: Currency;
  currency_secondary: Currency;
  monthly_net_income_total: number;
  expenses_mode: ExpensesMode;
  expenses_amount: number;
  expenses_percent: number;
  cash_reserve_start: number;
}

export type AssetType = 'home' | 'apartment' | 'car' | 'land' | 'custom';

export interface Loan {
  id: string;
  name: string;
  balance_remaining: number;
  apr_annual_percent: number;
  monthly_payment: number;
  type: 'annuity';
  early_payoff_penalty_amount: number;
}

export interface Asset {
  id: string;
  type: AssetType;
  name: string;
  icon_emoji: string;
  market_value: number;
  growth_rate_annual_percent: number;
  rented: boolean;
  net_rent_monthly: number;
  selling_cost_percent: number;
  loan?: Loan; // Tightly coupled loan
}

export type EventType = 
  | 'CHANGE_INCOME' 
  | 'CHANGE_EXPENSES' 
  | 'CHANGE_RENT' 
  | 'TOGGLE_RENTED' 
  | 'ADD_ASSET' 
  | 'ADD_LOAN' 
  | 'SELL_ASSET' 
  | 'CHANGE_APR';

export interface ScenarioEvent {
  id: string;
  type: EventType;
  start_month: number;
  end_month?: number;
  params: any;
}

export interface SimulationStep {
  month: number;
  netWorth: number;
  cashReserve: number;
  totalDebt: number;
  totalEquity: number;
  freeCashflow: number;
  interestPaidThisMonth: number;
}

export interface SimulationResult {
  steps: SimulationStep[];
  totalInterestPaid: number;
  debtFreeMonth: number | null;
}
