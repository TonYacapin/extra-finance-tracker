"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { formatCurrency, type Expense, type UserSettings } from "@/lib/storage"

interface SpendingTrendChartProps {
  expenses: Expense[]
  currency: UserSettings["currency"]
}

export function SpendingTrendChart({ expenses, currency }: SpendingTrendChartProps) {
  // Group expenses by date and calculate daily totals
  const dailySpending = expenses.reduce(
    (acc, expense) => {
      const date = expense.date
      const existing = acc.find((item) => item.date === date)
      if (existing) {
        existing.amount += expense.amount
      } else {
        acc.push({
          date,
          amount: expense.amount,
          formattedDate: new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        })
      }
      return acc
    },
    [] as { date: string; amount: number; formattedDate: string }[],
  )

  // Sort by date
  dailySpending.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  // Take last 14 days
  const recentSpending = dailySpending.slice(-14)

  if (recentSpending.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">No spending data to display</div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={recentSpending} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
      <XAxis dataKey="formattedDate" stroke="#888888" fontSize={12} />
      <YAxis
        stroke="#888888"
        fontSize={12}
        tickFormatter={(value) => formatCurrency(value, currency)}
      />
      <Tooltip
        formatter={(value: number) => [formatCurrency(value, currency), "Spent"]}
        labelStyle={{ color: "#222222" }}
        contentStyle={{
        backgroundColor: "#ffffff",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        }}
      />
      <Line
        type="monotone"
        dataKey="amount"
        stroke="#007bff"
        strokeWidth={3}
        dot={{ fill: "#007bff", strokeWidth: 2, r: 4 }}
        activeDot={{ r: 6, stroke: "#007bff", strokeWidth: 2 }}
      />
      </LineChart>
    </ResponsiveContainer>
  )
}
