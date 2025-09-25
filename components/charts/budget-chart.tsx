"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { formatCurrency, type UserSettings } from "@/lib/storage"

interface BudgetChartProps {
  monthlyIncome: number
  totalSpent: number
  totalSaved: number
  fixedExpenses: number
  currency: UserSettings["currency"]
}

export function BudgetChart({ monthlyIncome, totalSpent, totalSaved, fixedExpenses, currency }: BudgetChartProps) {
  const data = [
    { name: "Income", amount: monthlyIncome, fill: "#22c55e" },           // green
    { name: "Fixed Expenses", amount: fixedExpenses, fill: "#6366f1" },   // blue
    { name: "Variable Spending", amount: totalSpent, fill: "#ef4444" },   // red
    { name: "Saved", amount: totalSaved, fill: "#fbbf24" },               // yellow
  ]

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
        <YAxis
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickFormatter={(value) => formatCurrency(value, currency)}
        />
        <Tooltip
          formatter={(value: number) => [formatCurrency(value, currency), "Amount"]}
          labelStyle={{ color: "hsl(var(--foreground))" }}
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
