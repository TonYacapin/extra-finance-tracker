"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  getFinanceData,
  getCurrentMonthExpenses,
  getTotalSavedThisMonth,
  formatCurrency,
  type FinanceData,
} from "@/lib/storage"
import { DollarSign, TrendingUp, TrendingDown, Target, PlusCircle, Settings, BarChart3, PieChart } from "lucide-react"
import Link from "next/link"
import { ExpenseChart } from "@/components/charts/expense-chart"
import { BudgetChart } from "@/components/charts/budget-chart"
import { SpendingTrendChart } from "@/components/charts/spending-trend-chart"

export default function Dashboard() {
  const [data, setData] = useState<FinanceData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const financeData = getFinanceData()
    setData(financeData)
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your financial data...</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  const currentMonthExpenses = getCurrentMonthExpenses(data.expenses)
  const totalSpentThisMonth = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const totalSavedThisMonth = getTotalSavedThisMonth(data.dailySavings)
  const totalFixedExpenses = Object.values(data.settings.fixedExpenses).reduce((sum, expense) => sum + expense, 0)
  const remainingBudget = data.settings.dailyBudget * 30 - totalSpentThisMonth
  const budgetProgress =
    data.settings.dailyBudget > 0 ? (totalSpentThisMonth / (data.settings.dailyBudget * 30)) * 100 : 0

  // Check if user needs to set up their profile
  const needsSetup = data.settings.monthlyIncome === 0

  if (needsSetup) {
    return (
      <div className="p-6 lg:p-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mx-auto mb-4">
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Welcome to ExTra</h1>
            <p className="text-muted-foreground text-lg">
              Your personal finance tracker that helps you manage expenses and achieve your financial goals.
            </p>
          </div>

          <Card className="text-left">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Get Started
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                To begin tracking your finances, you'll need to set up your monthly income and fixed expenses. This
                helps ExTra calculate your optimal daily budget using the 50/30/20 rule.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button asChild className="flex-1">
                  <Link href="/settings">
                    <Settings className="h-4 w-4 mr-2" />
                    Set Up Your Profile
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Track your financial progress and stay on budget</p>
        </div>
        <Button asChild>
          <Link href="/expenses">
            <PlusCircle className="h-4 w-4 mr-2" />
            Add Expense
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {formatCurrency(data.settings.monthlyIncome, data.settings.currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Spent This Month</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {formatCurrency(totalSpentThisMonth, data.settings.currency)}
            </div>
            <p className="text-xs text-muted-foreground">{currentMonthExpenses.length} transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saved This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {formatCurrency(totalSavedThisMonth, data.settings.currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Budget</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">
              {formatCurrency(data.settings.dailyBudget, data.settings.currency).replace(/\.\d{2}$/, "")}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Budget Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between text-sm">
            <span>Spent: {formatCurrency(totalSpentThisMonth, data.settings.currency)}</span>
            <span>Budget: {formatCurrency(data.settings.dailyBudget * 30, data.settings.currency)}</span>
          </div>
          <Progress value={Math.min(budgetProgress, 100)} className="h-2" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{budgetProgress.toFixed(1)}% used</span>
            <span className={remainingBudget >= 0 ? "text-success" : "text-destructive"}>
              {formatCurrency(Math.abs(remainingBudget), data.settings.currency)}{" "}
              {remainingBudget >= 0 ? "remaining" : "over budget"}
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget Overview Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Budget Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BudgetChart
              monthlyIncome={data.settings.monthlyIncome}
              totalSpent={totalSpentThisMonth}
              totalSaved={totalSavedThisMonth}
              fixedExpenses={totalFixedExpenses}
              currency={data.settings.currency}
            />
          </CardContent>
        </Card>

        {/* Expense Categories Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Spending by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ExpenseChart expenses={currentMonthExpenses} currency={data.settings.currency} />
          </CardContent>
        </Card>
      </div>

      {/* Spending Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Daily Spending Trend
          </CardTitle>
          <p className="text-sm text-muted-foreground">Your spending pattern over the last 14 days</p>
        </CardHeader>
        <CardContent>
          <SpendingTrendChart expenses={currentMonthExpenses} currency={data.settings.currency} />
        </CardContent>
      </Card>

      {/* Recent Expenses */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Expenses</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link href="/expenses">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {currentMonthExpenses.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No expenses recorded this month</p>
              <Button asChild>
                <Link href="/expenses">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Your First Expense
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {currentMonthExpenses.slice(0, 5).map((expense) => (
                <div key={expense.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {expense.category} • {new Date(expense.date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-semibold text-destructive">
                    -{formatCurrency(expense.amount, data.settings.currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
