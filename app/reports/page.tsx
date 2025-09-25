"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getFinanceData, getCurrentMonthExpenses, getTotalSavedThisMonth, type FinanceData } from "@/lib/storage"
import { BarChart3, TrendingUp, TrendingDown, Target, Settings, Calendar, DollarSign } from "lucide-react"
import Link from "next/link"
import { MonthlyComparisonChart } from "@/components/charts/monthly-comparison-chart"
import { InsightsCard } from "@/components/insights-card"

export default function ReportsPage() {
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
          <p className="text-muted-foreground">Loading reports...</p>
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
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">No Data to Report</h1>
            <p className="text-muted-foreground text-lg">
              Set up your budget and start tracking expenses to see detailed financial reports and insights.
            </p>
          </div>

          <Button asChild size="lg">
            <Link href="/settings">
              <Settings className="h-4 w-4 mr-2" />
              Set Up Your Budget
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  const currentMonthExpenses = getCurrentMonthExpenses(data.expenses)
  const totalSpentThisMonth = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const totalSavedThisMonth = getTotalSavedThisMonth(data.dailySavings)
  const totalFixedExpenses = Object.values(data.settings.fixedExpenses).reduce((sum, expense) => sum + expense, 0)

  // Calculate key metrics
  const monthlyBudget = data.settings.dailyBudget * 30
  const budgetUtilization = monthlyBudget > 0 ? (totalSpentThisMonth / monthlyBudget) * 100 : 0
  const savingsRate = data.settings.monthlyIncome > 0 ? (totalSavedThisMonth / data.settings.monthlyIncome) * 100 : 0
  const netIncome = data.settings.monthlyIncome - totalFixedExpenses

  // Previous month comparison
  const now = new Date()
  const prevMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1
  const prevYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear()

  const prevMonthExpenses = data.expenses.filter((expense) => {
    const date = new Date(expense.date)
    return date.getMonth() === prevMonth && date.getFullYear() === prevYear
  })

  const prevMonthSpent = prevMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const spendingChange = prevMonthSpent > 0 ? ((totalSpentThisMonth - prevMonthSpent) / prevMonthSpent) * 100 : 0

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
          <BarChart3 className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports & Insights</h1>
          <p className="text-muted-foreground">Analyze your spending patterns and financial progress</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Utilization</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{budgetUtilization.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              ${totalSpentThisMonth.toLocaleString()} of ${monthlyBudget.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{savingsRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">${totalSavedThisMonth.toLocaleString()} saved this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Change</CardTitle>
            {spendingChange >= 0 ? (
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${spendingChange >= 0 ? "text-destructive" : "text-success"}`}>
              {spendingChange >= 0 ? "+" : ""}
              {spendingChange.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">vs. last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Income</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">${netIncome.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">after fixed expenses</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Comparison Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Monthly Financial Overview
          </CardTitle>
          <p className="text-sm text-muted-foreground">Compare your income, spending, and savings across months</p>
        </CardHeader>
        <CardContent>
          <MonthlyComparisonChart
            expenses={data.expenses}
            dailySavings={data.dailySavings}
            monthlyIncome={data.settings.monthlyIncome}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Financial Insights */}
        <InsightsCard expenses={data.expenses} dailySavings={data.dailySavings} settings={data.settings} />

        {/* Budget Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Budget Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Monthly Income</span>
                <span className="font-semibold text-success">${data.settings.monthlyIncome.toLocaleString()}</span>
              </div>

              <div className="space-y-2 pl-4 border-l-2 border-muted">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Fixed Expenses</span>
                  <span className="text-sm text-destructive">-${totalFixedExpenses.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Variable Spending</span>
                  <span className="text-sm text-destructive">-${totalSpentThisMonth.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t">
                <span className="font-medium">Remaining</span>
                <span
                  className={`font-semibold ${
                    data.settings.monthlyIncome - totalFixedExpenses - totalSpentThisMonth >= 0
                      ? "text-success"
                      : "text-destructive"
                  }`}
                >
                  ${(data.settings.monthlyIncome - totalFixedExpenses - totalSpentThisMonth).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t space-y-2">
              <h4 className="font-medium text-sm">Recommendations</h4>
              <div className="space-y-2">
                {savingsRate < 20 && (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      Savings
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Try to save at least 20% of your income (${(data.settings.monthlyIncome * 0.2).toLocaleString()})
                    </span>
                  </div>
                )}
                {budgetUtilization > 90 && (
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive" className="text-xs">
                      Budget
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Consider reducing discretionary spending to stay within budget
                    </span>
                  </div>
                )}
                {budgetUtilization < 75 && (
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="text-xs">
                      Great!
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      You're doing well staying within your budget limits
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
