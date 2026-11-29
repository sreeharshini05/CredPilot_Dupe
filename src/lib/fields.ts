// Single source of truth for the model's input schema.
// `key` = JSON feature name sent to your API. EDIT to match your trained pipeline exactly.
// Ranges are sanity checks only; values are never calculated or altered.
export type Kind = 'sel' | 'cur' | 'pct' | 'ratio' | 'score' | 'int' | 'dur'
export interface Field { key: string; label: string; kind: Kind; ph: string; unit?: string; range?: [number, number]; options?: string[] }
export const STATES = ['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','Uttarakhand','West Bengal']
export const SECTORS = ['Agriculture & allied','Auto components','Chemicals','Construction','Electronics','Food processing','Healthcare','Retail & trade','Services','Textiles','Transport & logistics','Other manufacturing'] // must match training categories
const cur = (key: string, label: string, ph: string, min = 0): Field => ({ key, label, kind: 'cur', ph, unit: 'INR', range: [min, 1e13] })
const pct = (key: string, label: string, ph: string, r: [number, number] = [0, 100]): Field => ({ key, label, kind: 'pct', ph, unit: '%', range: r })
const ratio = (key: string, label: string, ph: string): Field => ({ key, label, kind: 'ratio', ph, unit: 'ratio', range: [0, 10] })
export const SECTIONS: { title: string; fields: Field[] }[] = [
 { title: 'Business profile', fields: [
  { key: 'state', label: 'State', kind: 'sel', ph: 'Select state', options: STATES },
  { key: 'sector', label: 'Sector', kind: 'sel', ph: 'Select sector', options: SECTORS },
  { key: 'business_age', label: 'Business age', kind: 'int', ph: 'Enter business age', unit: 'years', range: [0, 150] },
  { key: 'employee_count', label: 'Employee count', kind: 'int', ph: 'Enter employee count', unit: 'people', range: [0, 100000] }] },
 { title: 'Financial information', fields: [
  cur('annual_revenue', 'Annual revenue', 'Enter annual revenue'), cur('annual_expenses', 'Annual expenses', 'Enter annual expenses'),
  cur('annual_net_profit', 'Annual net profit', 'Enter annual net profit (may be negative)', -1e13), pct('revenue_growth_rate', 'Revenue growth rate', 'Enter revenue growth rate', [-100, 1000])] },
 { title: 'Tax and compliance', fields: [
  pct('gst_filing_compliance_rate', 'GST filing compliance rate', 'Enter GST compliance rate'), cur('estimated_annual_tax_due', 'Estimated annual tax due', 'Enter estimated tax due'),
  cur('estimated_annual_tax_paid', 'Estimated annual tax paid', 'Enter estimated tax paid'), pct('payroll_compliance_rate', 'Payroll compliance rate', 'Enter payroll compliance rate')] },
 { title: 'Banking and cash flow', fields: [
  cur('monthly_payroll', 'Monthly payroll', 'Enter monthly payroll'), cur('monthly_bank_credits', 'Monthly bank credits', 'Enter monthly credits'),
  cur('monthly_bank_debits', 'Monthly bank debits', 'Enter monthly debits'), cur('avg_monthly_bank_balance', 'Average monthly bank balance', 'Enter average balance'),
  ratio('cash_flow_volatility', 'Cash flow volatility', 'Enter cash flow volatility')] },
 { title: 'Credit and loan information', fields: [
  cur('existing_loan_outstanding', 'Existing loan outstanding', 'Enter existing loan outstanding'), ratio('emi_payment_to_income_ratio', 'EMI payment to income ratio', 'Enter EMI to income ratio'),
  { key: 'repayment_history_score', label: 'Repayment history score', kind: 'score', ph: 'Enter repayment history score', unit: '/ 100', range: [0, 100] },
  { key: 'credit_score', label: 'Credit score', kind: 'score', ph: 'Enter credit score', unit: '300–900', range: [300, 900] },
  cur('requested_loan_amount', 'Requested loan amount', 'Enter requested loan amount', 1),
  { key: 'requested_loan_tenure', label: 'Requested loan tenure', kind: 'dur', ph: 'Enter tenure', unit: 'months', range: [1, 360] }, ratio('debt_to_income_ratio', 'Debt to income ratio', 'Enter debt to income ratio')] }]
export const ALL_FIELDS = SECTIONS.flatMap(s => s.fields)
export const isInt = (f: Field) => f.kind === 'int' || f.kind === 'dur' || f.key === 'credit_score'
export function validateField(f: Field, raw: string): string {
  const v = (raw ?? '').trim(); if (!v) return 'Required'; if (f.kind === 'sel') return ''
  const n = Number(v); if (!Number.isFinite(n)) return 'Enter a valid number'
  if (isInt(f) && !Number.isInteger(n)) return 'Whole numbers only'
  if (f.range && (n < f.range[0] || n > f.range[1])) return `Allowed range ${f.range[0]} to ${f.range[1]}`
  return ''
}
