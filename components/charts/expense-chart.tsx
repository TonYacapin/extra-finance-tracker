"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { formatCurrency, type Expense, type UserSettings } from "@/lib/storage"

interface ExpenseChartProps {
  expenses: Expense[]
  currency: UserSettings["currency"]
}

const COLORS = {
  Food: "#4F8A8B",
  Transport: "#F9A826",
  Bills: "#E84545",
  Entertainment: "#903749",
  Shopping: "#2B2E4A",
  Healthcare: "#43C59E",
  Other: "#FFB400",
}

export function ExpenseChart({ expenses, currency }: ExpenseChartProps) {
  // Group expenses by category
  const categoryData = expenses.reduce(
    (acc, expense) => {
      const existing = acc.find((item) => item.category === expense.category)
      if (existing) {
        existing.amount += expense.amount
      } else {
        acc.push({
          category: expense.category,
          amount: expense.amount,
        })
      }
      return acc
    },
    [] as { category: string; amount: number }[],
  )

  // Sort by amount descending
  categoryData.sort((a, b) => b.amount - a.amount)

  if (categoryData.length === 0) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">No expense data to display</div>
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={120} paddingAngle={2} dataKey="amount">
          {categoryData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[entry.category as keyof typeof COLORS] || COLORS.Other} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => [formatCurrency(value, currency), "Amount"]}
          labelStyle={{ color: "hsl(var(--foreground))" }}
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Legend wrapperStyle={{ color: "hsl(var(--foreground))" }} formatter={(value) => value} />
      </PieChart>
    </ResponsiveContainer>
  )
}
