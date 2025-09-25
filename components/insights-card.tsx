"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Target, Lightbulb } from "lucide-react"
import type { Expense, DailySavings, UserSettings } from "@/lib/storage"

interface InsightsCardProps {
  expenses: Expense[]
  dailySavings: DailySavings[]
  settings: UserSettings
}

export function InsightsCard({ expenses, dailySavings, settings }: InsightsCardProps) {
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  // Current month data
  const currentMonthExpenses = expenses.filter((expense) => {
    const date = new Date(expense.date)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  })

  const currentMonthSpent = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const currentMonthSaved = dailySavings
    .filter((saving) => {
      const date = new Date(saving.date)
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear
    })
    .reduce((sum, saving) => sum + saving.saved, 0)

  // Previous month data
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear

  const prevMonthExpenses = expenses.filter((expense) => {
    const date = new Date(expense.date)
    return date.getMonth() === prevMonth && date.getFullYear() === prevYear
  })

  const prevMonthSpent = prevMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0)

  // Calculate insights
  const totalFixedExpenses = Object.values(settings.fixedExpenses).reduce((sum, expense) => sum + expense, 0)
  const monthlyBudget = settings.dailyBudget * 30
  const budgetUtilization = monthlyBudget > 0 ? (currentMonthSpent / monthlyBudget) * 100 : 0
  const savingsRate = settings.monthlyIncome > 0 ? (currentMonthSaved / settings.monthlyIncome) * 100 : 0
  const spendingChange = prevMonthSpent > 0 ? ((currentMonthSpent - prevMonthSpent) / prevMonthSpent) * 100 : 0

  // Category analysis
  const categorySpending = currentMonthExpenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>,
  )

  const topCategory = Object.entries(categorySpending).sort(([, a], [, b]) => b - a)[0]

  // Generate insights
  const insights = []

  // Budget performance
  if (budgetUtilization <= 75) {
    insights.push({
      type: "success" as const,
      icon: <CheckCircle className="h-4 w-4" />,
      title: "Great Budget Control",
      description: `You've used only ${budgetUtilization.toFixed(1)}% of your monthly budget. Keep it up!`,
    })
  } else if (budgetUtilization <= 100) {
    insights.push({
      type: "warning" as const,
      icon: <AlertTriangle className="h-4 w-4" />,
      title: "Approaching Budget Limit",
      description: `You've used ${budgetUtilization.toFixed(1)}% of your monthly budget. Consider reducing discretionary spending.`,
    })
  } else {
    insights.push({
      type: "danger" as const,
      icon: <TrendingDown className="h-4 w-4" />,
      title: "Over Budget",
      description: `You've exceeded your monthly budget by ${(budgetUtilization - 100).toFixed(1)}%. Review your spending patterns.`,
    })
  }

  // Savings rate
  if (savingsRate >= 20) {
    insights.push({
      type: "success" as const,
      icon: <Target className="h-4 w-4" />,
      title: "Excellent Savings Rate",
      description: `You're saving ${savingsRate.toFixed(1)}% of your income, exceeding the recommended 20%.`,
    })
  } else if (savingsRate >= 10) {
    insights.push({
      type: "info" as const,
      icon: <TrendingUp className="h-4 w-4" />,
      title: "Good Savings Progress",
      description: `You're saving ${savingsRate.toFixed(1)}% of your income. Try to reach the 20% target.`,
    })
  } else {
    insights.push({
      type: "warning" as const,
      icon: <AlertTriangle className="h-4 w-4" />,
      title: "Low Savings Rate",
      description: `You're only saving ${savingsRate.toFixed(1)}% of your income. Consider reducing expenses to increase savings.`,
    })
  }

  // Spending trend
  if (Math.abs(spendingChange) > 20) {
    insights.push({
      type: spendingChange > 0 ? ("warning" as const) : ("success" as const),
      icon: spendingChange > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />,
      title: `Spending ${spendingChange > 0 ? "Increased" : "Decreased"}`,
      description: `Your spending ${spendingChange > 0 ? "increased" : "decreased"} by ${Math.abs(spendingChange).toFixed(1)}% compared to last month.`,
    })
  }

  // Top spending category
  if (topCategory) {
    const [category, amount] = topCategory
    const percentage = (amount / currentMonthSpent) * 100
    insights.push({
      type: "info" as const,
      icon: <Lightbulb className="h-4 w-4" />,
      title: "Top Spending Category",
      description: `${category} accounts for ${percentage.toFixed(1)}% ($${amount.toFixed(2)}) of your monthly spending.`,
    })
  }

  const getVariantForType = (type: string) => {
    switch (type) {
      case "success":
        return "default"
      case "warning":
        return "secondary"
      case "danger":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5" />
          Financial Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            Add more expenses to get personalized insights about your spending habits.
          </p>
        ) : (
          insights.map((insight, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <div className="flex-shrink-0 mt-0.5">{insight.icon}</div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm">{insight.title}</h4>
                  <Badge variant={getVariantForType(insight.type)} className="text-xs">
                    {insight.type}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
