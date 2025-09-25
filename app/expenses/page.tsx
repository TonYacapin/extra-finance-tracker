"use client"

import { useEffect, useState } from "react"
import { getFinanceData, saveFinanceData, type FinanceData, type Expense, type DailySavings } from "@/lib/storage"
import { ExpenseForm } from "@/components/expense-form"
import { ExpenseList } from "@/components/expense-list"
import { DailyBudgetTracker } from "@/components/daily-budget-tracker"
import { Button } from "@/components/ui/button"
import { PlusCircle, Settings } from "lucide-react"
import Link from "next/link"

export default function ExpensesPage() {
  const [data, setData] = useState<FinanceData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const financeData = getFinanceData()
    setData(financeData)
    setIsLoading(false)
  }, [])

  const handleExpenseAdded = (expense: Expense) => {
    if (!data) return

    const updatedExpenses = [...data.expenses, expense]

    // Calculate daily savings for the expense date
    const expenseDate = expense.date
    const dayExpenses = updatedExpenses.filter((e) => e.date === expenseDate)
    const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0)
    const dailySaved = Math.max(0, data.settings.dailyBudget - dayTotal)

    // Update or add daily savings record
    const existingSavingsIndex = data.dailySavings.findIndex((s) => s.date === expenseDate)
    const updatedDailySavings = [...data.dailySavings]

    const savingsRecord: DailySavings = {
      date: expenseDate,
      budgetAmount: data.settings.dailyBudget,
      actualSpent: dayTotal,
      saved: dailySaved,
    }

    if (existingSavingsIndex >= 0) {
      updatedDailySavings[existingSavingsIndex] = savingsRecord
    } else {
      updatedDailySavings.push(savingsRecord)
    }

    const updatedData = {
      ...data,
      expenses: updatedExpenses,
      dailySavings: updatedDailySavings,
    }

    saveFinanceData(updatedData)
    setData(updatedData)
  }

  const handleExpenseDeleted = (expenseId: string) => {
    if (!data) return

    const expenseToDelete = data.expenses.find((e) => e.id === expenseId)
    if (!expenseToDelete) return

    const updatedExpenses = data.expenses.filter((e) => e.id !== expenseId)

    // Recalculate daily savings for the affected date
    const expenseDate = expenseToDelete.date
    const dayExpenses = updatedExpenses.filter((e) => e.date === expenseDate)
    const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0)
    const dailySaved = Math.max(0, data.settings.dailyBudget - dayTotal)

    // Update daily savings record
    const existingSavingsIndex = data.dailySavings.findIndex((s) => s.date === expenseDate)
    const updatedDailySavings = [...data.dailySavings]

    if (existingSavingsIndex >= 0) {
      if (dayExpenses.length === 0) {
        // Remove savings record if no expenses for that day
        updatedDailySavings.splice(existingSavingsIndex, 1)
      } else {
        // Update savings record
        updatedDailySavings[existingSavingsIndex] = {
          date: expenseDate,
          budgetAmount: data.settings.dailyBudget,
          actualSpent: dayTotal,
          saved: dailySaved,
        }
      }
    }

    const updatedData = {
      ...data,
      expenses: updatedExpenses,
      dailySavings: updatedDailySavings,
    }

    saveFinanceData(updatedData)
    setData(updatedData)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading expenses...</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  // Check if user needs to set up their profile
  const needsSetup = data.settings.monthlyIncome === 0

  if (needsSetup) {
    return (
      <div className="p-6 lg:p-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mx-auto mb-4">
              <PlusCircle className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Set Up Your Budget First</h1>
            <p className="text-muted-foreground text-lg">
              Before you can track expenses, you need to configure your monthly income and budget settings.
            </p>
          </div>

          <Button asChild size="lg">
            <Link href="/settings">
              <Settings className="h-4 w-4 mr-2" />
              Go to Settings
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
          <PlusCircle className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Expense Tracker</h1>
          <p className="text-muted-foreground">Log your daily expenses and track your budget</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Add Expense & Budget Tracker */}
        <div className="space-y-6">
          <ExpenseForm onExpenseAdded={handleExpenseAdded} dailyBudget={data.settings.dailyBudget} />
          <DailyBudgetTracker expenses={data.expenses} dailyBudget={data.settings.dailyBudget} />
        </div>

        {/* Right Column - Expense List */}
        <div className="lg:col-span-2">
          <ExpenseList expenses={data.expenses} onExpenseDeleted={handleExpenseDeleted} />
        </div>
      </div>
    </div>
  )
}
