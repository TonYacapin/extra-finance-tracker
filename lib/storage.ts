export type Currency = typeof currencyOptions[number]["value"]

export interface UserSettings {
  monthlyIncome: number
  fixedExpenses: {
    rent: number
    utilities: number
    groceries: number
    subscriptions: number
    other: number
  }
  dailyBudget: number
  theme: "light" | "dark" | "system"
  currency: Currency
}

export interface Expense {
  id: string
  amount: number
  description: string
  category: "Food" | "Transport" | "Bills" | "Entertainment" | "Shopping" | "Healthcare" | "Other"
  date: string
  timestamp: number
}

export interface DailySavings {
  date: string
  budgetAmount: number
  actualSpent: number
  saved: number
}

export interface FinanceData {
  settings: UserSettings
  expenses: Expense[]
  dailySavings: DailySavings[]
}

const STORAGE_KEY = "extra-finance-data"

const defaultSettings: UserSettings = {
  monthlyIncome: 0,
  fixedExpenses: {
    rent: 0,
    utilities: 0,
    groceries: 0,
    subscriptions: 0,
    other: 0,
  },
  dailyBudget: 0,
  theme: "system",
  currency: "USD",
}

const defaultData: FinanceData = {
  settings: defaultSettings,
  expenses: [],
  dailySavings: [],
}

export function getFinanceData(): FinanceData {
  if (typeof window === "undefined") return defaultData

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return defaultData

    const parsed = JSON.parse(stored)
    return {
      ...defaultData,
      ...parsed,
      settings: { ...defaultSettings, ...parsed.settings },
    }
  } catch (error) {
    console.error("Error loading finance data:", error)
    return defaultData
  }
}

export function saveFinanceData(data: FinanceData): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error("Error saving finance data:", error)
  }
}

export function calculateDailyBudget(monthlyIncome: number, fixedExpenses: UserSettings["fixedExpenses"]): number {
  const totalFixedExpenses = Object.values(fixedExpenses).reduce((sum, expense) => sum + expense, 0)
  const remainingIncome = monthlyIncome - totalFixedExpenses

  // 50/30/20 rule
  const wantsAmount = remainingIncome * 0.6
  const dailyBudget = wantsAmount / 30
  return Math.max(0, dailyBudget)
}

export function getCurrentMonthExpenses(expenses: Expense[]): Expense[] {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  return expenses.filter((expense) => {
    const expenseDate = new Date(expense.date)
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear
  })
}

export function getTotalSavedThisMonth(dailySavings: DailySavings[]): number {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  return dailySavings
    .filter((saving) => {
      const savingDate = new Date(saving.date)
      return savingDate.getMonth() === currentMonth && savingDate.getFullYear() === currentYear
    })
    .reduce((total, saving) => total + saving.saved, 0)
}

// ✅ central source of truth for currencies
export const currencyOptions = [
  { value: "USD", label: "US Dollar ($)", symbol: "$" },
  { value: "EUR", label: "Euro (€)", symbol: "€" },
  { value: "GBP", label: "British Pound (£)", symbol: "£" },
  { value: "CAD", label: "Canadian Dollar (C$)", symbol: "C$" },
  { value: "AUD", label: "Australian Dollar (A$)", symbol: "A$" },
  { value: "JPY", label: "Japanese Yen (¥)", symbol: "¥" },
  { value: "CHF", label: "Swiss Franc (CHF)", symbol: "CHF" },
  { value: "CNY", label: "Chinese Yuan (¥)", symbol: "¥" },
  { value: "PHP", label: "Philippine Peso (₱)", symbol: "₱" },
  { value: "INR", label: "Indian Rupee (₹)", symbol: "₹" },
  { value: "SGD", label: "Singapore Dollar (S$)", symbol: "S$" },
  { value: "HKD", label: "Hong Kong Dollar (HK$)", symbol: "HK$" },
  { value: "KRW", label: "South Korean Won (₩)", symbol: "₩" },
  { value: "NZD", label: "New Zealand Dollar (NZ$)", symbol: "NZ$" },
  { value: "SEK", label: "Swedish Krona (kr)", symbol: "kr" },
  { value: "NOK", label: "Norwegian Krone (kr)", symbol: "kr" },
  { value: "DKK", label: "Danish Krone (kr)", symbol: "kr" },
  { value: "THB", label: "Thai Baht (฿)", symbol: "฿" },
  { value: "MYR", label: "Malaysian Ringgit (RM)", symbol: "RM" },
  { value: "IDR", label: "Indonesian Rupiah (Rp)", symbol: "Rp" },
] as const

// ✅ formatCurrency now uses currencyOptions
export function formatCurrency(amount: number, currency: Currency): string {
  const currencyMeta = currencyOptions.find((c) => c.value === currency)
  if (!currencyMeta) return amount.toFixed(2) // fallback

  const symbol = currencyMeta.symbol

  // Special case: no decimals for JPY, CNY, KRW, IDR
  const noDecimals = ["JPY", "CNY", "KRW", "IDR"]
  if (noDecimals.includes(currency)) {
    return `${symbol}${Math.round(amount).toLocaleString()}`
  }

  return `${symbol}${amount.toFixed(2)}`
}
