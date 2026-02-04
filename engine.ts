
import { 
  Household, 
  Asset, 
  Loan, 
  ScenarioEvent, 
  SimulationStep, 
  SimulationResult,
  EventType
} from './types';
import { deepClone } from './utils';

const EVENT_PRIORITY: Record<EventType, number> = {
  'SELL_ASSET': 1,
  'TOGGLE_RENTED': 2,
  'CHANGE_INCOME': 3,
  'CHANGE_EXPENSES': 4,
  'CHANGE_RENT': 5,
  'CHANGE_APR': 6,
  'ADD_ASSET': 7,
  'ADD_LOAN': 8
};

export const runSimulation = (
  household: Household,
  initialAssets: Asset[],
  initialLoans: Loan[],
  events: ScenarioEvent[] = [],
  horizonMonths: number = 60
): SimulationResult => {
  let currentAssets = deepClone(initialAssets);
  let currentLoans = deepClone(initialLoans);
  let currentHousehold = deepClone(household);
  let cashReserve = household.cash_reserve_start;
  let totalInterestPaid = 0;
  let debtFreeMonth: number | null = null;

  const steps: SimulationStep[] = [];

  for (let m = 0; m <= horizonMonths; m++) {
    const activeEvents = events
      .filter(e => e.start_month === m)
      .sort((a, b) => (EVENT_PRIORITY[a.type] || 99) - (EVENT_PRIORITY[b.type] || 99));
    
    for (const event of activeEvents) {
      switch (event.type) {
        case 'CHANGE_INCOME':
          if (event.params.percent_change_income !== undefined) {
            currentHousehold.monthly_net_income_total *= (1 + event.params.percent_change_income / 100);
          }
          if (event.params.fixed_income !== undefined) {
            currentHousehold.monthly_net_income_total = event.params.fixed_income;
          }
          break;
        case 'CHANGE_EXPENSES':
          if (event.params.expenses_amount !== undefined) currentHousehold.expenses_amount = event.params.expenses_amount;
          if (event.params.expenses_percent !== undefined) currentHousehold.expenses_percent = event.params.expenses_percent;
          if (event.params.expenses_mode !== undefined) currentHousehold.expenses_mode = event.params.expenses_mode;
          break;
        case 'ADD_ASSET':
          const assetToAdd = deepClone(event.params.asset);
          currentAssets.push(assetToAdd);
          if (event.params.funding === 'cash_reserve') {
            cashReserve -= (event.params.down_payment || 0);
          }
          break;
        case 'SELL_ASSET':
          const sAssetIdx = currentAssets.findIndex(a => a.id === event.params.asset_id);
          if (sAssetIdx !== -1) {
            const sAsset = currentAssets[sAssetIdx];
            const salePrice = event.params.sale_price || sAsset.market_value;
            const sellingCost = salePrice * (sAsset.selling_cost_percent / 100);
            const netProceeds = salePrice - sellingCost;
            const loanPayoff = sAsset.loan?.balance_remaining || 0;
            const finalCashImpact = netProceeds - loanPayoff;
            
            currentAssets.splice(sAssetIdx, 1);
            cashReserve += finalCashImpact;
          }
          break;
      }
    }

    let interestThisMonth = 0;
    let totalLoanPayments = 0;

    currentLoans.forEach(loan => {
      const r = (loan.apr_annual_percent / 100) / 12;
      const interest = Math.max(0, loan.balance_remaining * r);
      interestThisMonth += interest;
      totalInterestPaid += interest;
      const principalPaid = Math.max(0, loan.monthly_payment - interest);
      loan.balance_remaining = Math.max(0, loan.balance_remaining - principalPaid);
      totalLoanPayments += (loan.balance_remaining > 0 ? loan.monthly_payment : 0);
    });

    currentAssets.forEach(asset => {
      if (asset.loan) {
        const r = (asset.loan.apr_annual_percent / 100) / 12;
        const interest = Math.max(0, asset.loan.balance_remaining * r);
        interestThisMonth += interest;
        totalInterestPaid += interest;
        const principalPaid = Math.max(0, asset.loan.monthly_payment - interest);
        asset.loan.balance_remaining = Math.max(0, asset.loan.balance_remaining - principalPaid);
        totalLoanPayments += (asset.loan.balance_remaining > 0 ? asset.loan.monthly_payment : 0);
      }
      const monthlyGrowth = Math.pow(1 + asset.growth_rate_annual_percent / 100, 1/12) - 1;
      asset.market_value *= (1 + monthlyGrowth);
    });

    const income = currentHousehold.monthly_net_income_total;
    const livingExpenses = currentHousehold.expenses_mode === 'amount' 
      ? currentHousehold.expenses_amount 
      : income * (currentHousehold.expenses_percent / 100);
    const totalRentIncome = currentAssets.reduce((sum, a) => sum + (a.rented ? a.net_rent_monthly : 0), 0);
    
    const freeCashflow = income - livingExpenses - totalLoanPayments + totalRentIncome;
    cashReserve += freeCashflow;

    const totalAssetValue = currentAssets.reduce((sum, a) => sum + a.market_value, 0);
    const totalDebt = currentLoans.reduce((sum, l) => sum + l.balance_remaining, 0) + 
                     currentAssets.reduce((sum, a) => sum + (a.loan?.balance_remaining || 0), 0);
    
    if (totalDebt <= 0 && debtFreeMonth === null) debtFreeMonth = m;

    steps.push({
      month: m,
      netWorth: totalAssetValue + cashReserve - totalDebt,
      cashReserve,
      totalDebt,
      totalEquity: currentAssets.reduce((sum, a) => sum + (a.market_value - (a.loan?.balance_remaining || 0)), 0),
      freeCashflow,
      interestPaidThisMonth: interestThisMonth
    });
  }

  return { steps, totalInterestPaid, debtFreeMonth };
};
