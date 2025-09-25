"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { PlusCircle, DollarSign } from "lucide-react"
import { formatCurrency, currencyOptions, type Expense, type UserSettings } from "@/lib/storage"

interface ExpenseFormProps {
  onExpenseAdded: (expense: Expense) => void
  dailyBudget: number
  currency: UserSettings["currency"]
}

const categories = ["Food", "Transport", "Bills", "Entertainment", "Shopping", "Healthcare", "Other"] as const

export function ExpenseForm({ onExpenseAdded, dailyBudget, currency }: ExpenseFormProps) {
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState<(typeof categories)[number] | "">("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const currencySymbol = currencyOptions.find((c) => c.value === currency)?.symbol || "$"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!amount || !description || !category) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    const expenseAmount = Number.parseFloat(amount)
    if (isNaN(expenseAmount) || expenseAmount <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid expense amount.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const expense: Expense = {
        id: crypto.randomUUID(),
        amount: expenseAmount,
        description: description.trim(),
        category,
        date,
        timestamp: Date.now(),
      }

      onExpenseAdded(expense)

      // Reset form
      setAmount("")
      setDescription("")
      setCategory("")
      setDate(new Date().toISOString().split("T")[0])

      // Show success message with budget context
      const isOverBudget = expenseAmount > dailyBudget
      toast({
        title: "Expense added",
        description: isOverBudget
          ? `Added ${formatCurrency(expenseAmount, currency)} expense. This exceeds your daily budget of ${formatCurrency(dailyBudget, currency)}.`
          : `Added ${formatCurrency(expenseAmount, currency)} expense. You have ${formatCurrency(dailyBudget - expenseAmount, currency)} left in your daily budget.`,
        variant: isOverBudget ? "destructive" : "default",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add expense. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlusCircle className="h-5 w-5" />
          Add New Expense
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount">Amount ({currencySymbol}) *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What did you spend on?"
              required
            />
          </div>

          <div>
            <Label htmlFor="date">Date</Label>
            <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                Adding...
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Expense
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
