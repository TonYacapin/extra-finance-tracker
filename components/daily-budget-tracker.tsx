"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Target, TrendingUp, TrendingDown, AlertCircle } from "lucide-react"
import type { Expense } from "@/lib/storage"

interface DailyBudgetTrackerProps {
  expenses: Expense[]
  dailyBudget: number
}

export function DailyBudgetTracker({ expenses, dailyBudget }: DailyBudgetTrackerProps) {
  const today = new Date().toISOString().split("T")[0]
  const todayExpenses = expenses.filter((expense) => expense.date === today)
  const todaySpent = todayExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const remaining = dailyBudget - todaySpent
  const progress = dailyBudget > 0 ? (todaySpent / dailyBudget) * 100 : 0

  // Calculate weekly average
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const weeklyExpenses = expenses.filter((expense) => new Date(expense.date) >= oneWeekAgo)
  const weeklyAverage =
    weeklyExpenses.length > 0 ? weeklyExpenses.reduce((sum, expense) => sum + expense.amount, 0) / 7 : 0

  const getStatusColor = () => {
    if (progress <= 75) return "text-success"
    if (progress <= 100) return "text-warning"
    return "text-destructive"
  }

  const getStatusIcon = () => {
    if (progress <= 75) return <TrendingUp className="h-4 w-4 text-success" />
    if (progress <= 100) return <AlertCircle className="h-4 w-4 text-warning" />
    return <TrendingDown className="h-4 w-4 text-destructive" />
  }

  const getStatusMessage = () => {
    if (progress <= 75) return "On track"
    if (progress <= 100) return "Close to limit"
    return "Over budget"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Today's Budget
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Today's Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Daily Budget Progress</span>
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              <Badge variant={progress > 100 ? "destructive" : progress > 75 ? "secondary" : "default"}>
                {getStatusMessage()}
              </Badge>
            </div>
          </div>

          <Progress value={Math.min(progress, 100)} className="h-3" />

          <div className="flex justify-between text-sm">
            <span>Spent: ${todaySpent.toFixed(2)}</span>
            <span>Budget: ${dailyBudget.toFixed(2)}</span>
          </div>

          <div className="text-center">
            <span className={`text-lg font-bold ${getStatusColor()}`}>
              ${Math.abs(remaining).toFixed(2)} {remaining >= 0 ? "remaining" : "over budget"}
            </span>
          </div>
        </div>

        {/* Today's Expenses */}
        <div className="space-y-3">
          <h4 className="font-medium">Today's Expenses ({todayExpenses.length})</h4>
          {todayExpenses.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No expenses recorded today</p>
          ) : (
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {todayExpenses.map((expense) => (
                <div key={expense.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <div>
                    <span className="text-sm font-medium">{expense.description}</span>
                    <span className="text-xs text-muted-foreground ml-2">{expense.category}</span>
                  </div>
                  <span className="text-sm font-semibold text-destructive">-${expense.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weekly Average */}
        <div className="pt-3 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">7-day average:</span>
            <span className="font-medium">${weeklyAverage.toFixed(2)}/day</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">vs. budget:</span>
            <span className={weeklyAverage <= dailyBudget ? "text-success" : "text-destructive"}>
              {weeklyAverage <= dailyBudget ? "Under" : "Over"} by ${Math.abs(weeklyAverage - dailyBudget).toFixed(2)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
