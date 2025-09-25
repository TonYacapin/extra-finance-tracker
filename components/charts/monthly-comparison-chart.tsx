"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import type { Expense, DailySavings } from "@/lib/storage"

interface MonthlyComparisonChartProps {
  expenses: Expense[]
  dailySavings: DailySavings[]
  monthlyIncome: number
}

export function MonthlyComparisonChart({ expenses, dailySavings, monthlyIncome }: MonthlyComparisonChartProps) {
  // Group data by month
  const monthlyData = expenses.reduce(
    (acc, expense) => {
      const date = new Date(expense.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      const monthName = date.toLocaleDateString("en-US", { year: "numeric", month: "short" })

      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthName,
          spent: 0,
          saved: 0,
          income: monthlyIncome,
        }
      }

      acc[monthKey].spent += expense.amount
      return acc
    },
    {} as Record<string, { month: string; spent: number; saved: number; income: number }>,
  )

  // Add savings data
  dailySavings.forEach((saving) => {
    const date = new Date(saving.date)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

    if (monthlyData[monthKey]) {
      monthlyData[monthKey].saved += saving.saved
    }
  })

  const chartData = Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month))

  if (chartData.length === 0) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">No data to display</div>
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
        <YAxis
          stroke="#6b7280"
          fontSize={12}
          tickFormatter={(value) => `$${value.toLocaleString()}`}
        />
        <Tooltip
          formatter={(value: number, name: string) => [`$${value.toLocaleString()}`, name]}
          labelStyle={{ color: "#111827" }}
          contentStyle={{
        backgroundColor: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
          }}
        />
        <Legend />
        <Bar dataKey="income" fill="#22c55e" name="Income" radius={[2, 2, 0, 0]} />
        <Bar dataKey="spent" fill="#ef4444" name="Spent" radius={[2, 2, 0, 0]} />
        <Bar dataKey="saved" fill="#6366f1" name="Saved" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
