"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useTheme } from "@/components/theme-provider"
import {
  getFinanceData,
  saveFinanceData,
  calculateDailyBudget,
  formatCurrency,
  currencyOptions,
  type UserSettings,
  type FinanceData,
} from "@/lib/storage"
import { Settings, DollarSign, Calculator, Palette, Save, Globe } from "lucide-react"

export default function SettingsPage() {
  const [data, setData] = useState<FinanceData | null>(null)
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    const financeData = getFinanceData()
    setData(financeData)
    setSettings(financeData.settings)
    setIsLoading(false)
  }, [])

  const handleSave = async () => {
    if (!data || !settings) return

    setIsSaving(true)

    try {
      // Calculate daily budget based on 50/30/20 rule
      const calculatedDailyBudget = calculateDailyBudget(settings.monthlyIncome, settings.fixedExpenses)

      const updatedSettings = {
        ...settings,
        dailyBudget: calculatedDailyBudget,
      }

      const updatedData = {
        ...data,
        settings: updatedSettings,
      }

      saveFinanceData(updatedData)
      setData(updatedData)
      setSettings(updatedSettings)

      toast({
        title: "Settings saved",
        description: "Your financial settings have been updated successfully.",
      })

      // If this was initial setup, redirect to dashboard
      if (data.settings.monthlyIncome === 0) {
        router.push("/")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    if (!settings) return
    setSettings({ ...settings, theme: newTheme })
    setTheme(newTheme)
  }

  if (isLoading || !settings) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    )
  }

  const totalFixedExpenses = Object.values(settings.fixedExpenses).reduce((sum, expense) => sum + expense, 0)
  const remainingAfterFixed = settings.monthlyIncome - totalFixedExpenses
  const suggestedDailyBudget = calculateDailyBudget(settings.monthlyIncome, settings.fixedExpenses)

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Configure your financial profile and preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Income Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Monthly Income
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="monthlyIncome">
                  Monthly Income ({currencyOptions.find((c) => c.value === settings.currency)?.symbol})
                </Label>
                <Input
                  id="monthlyIncome"
                  type="number"
                  value={settings.monthlyIncome || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      monthlyIncome: Number.parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="Enter your monthly income"
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Fixed Expenses */}
          <Card>
            <CardHeader>
              <CardTitle>Fixed Monthly Expenses</CardTitle>
              <p className="text-sm text-muted-foreground">
                These are your regular monthly expenses that don't change much.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="rent">
                    Rent/Mortgage ({currencyOptions.find((c) => c.value === settings.currency)?.symbol})
                  </Label>
                  <Input
                    id="rent"
                    type="number"
                    value={settings.fixedExpenses.rent || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        fixedExpenses: {
                          ...settings.fixedExpenses,
                          rent: Number.parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="utilities">
                    Utilities ({currencyOptions.find((c) => c.value === settings.currency)?.symbol})
                  </Label>
                  <Input
                    id="utilities"
                    type="number"
                    value={settings.fixedExpenses.utilities || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        fixedExpenses: {
                          ...settings.fixedExpenses,
                          utilities: Number.parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="groceries">
                    Groceries ({currencyOptions.find((c) => c.value === settings.currency)?.symbol})
                  </Label>
                  <Input
                    id="groceries"
                    type="number"
                    value={settings.fixedExpenses.groceries || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        fixedExpenses: {
                          ...settings.fixedExpenses,
                          groceries: Number.parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="subscriptions">
                    Subscriptions ({currencyOptions.find((c) => c.value === settings.currency)?.symbol})
                  </Label>
                  <Input
                    id="subscriptions"
                    type="number"
                    value={settings.fixedExpenses.subscriptions || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        fixedExpenses: {
                          ...settings.fixedExpenses,
                          subscriptions: Number.parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="other">
                    Other Fixed Expenses ({currencyOptions.find((c) => c.value === settings.currency)?.symbol})
                  </Label>
                  <Input
                    id="other"
                    type="number"
                    value={settings.fixedExpenses.other || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        fixedExpenses: {
                          ...settings.fixedExpenses,
                          other: Number.parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
              </div>

              <Separator />

              <div className="flex justify-between items-center font-medium">
                <span>Total Fixed Expenses:</span>
                <span className="text-destructive">{formatCurrency(totalFixedExpenses, settings.currency)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Currency
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="currency">Preferred Currency</Label>
                <Select
                  value={settings.currency}
                  onValueChange={(value: UserSettings["currency"]) => setSettings({ ...settings, currency: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencyOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Theme Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Appearance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Light Mode</Label>
                    <p className="text-sm text-muted-foreground">Use light theme</p>
                  </div>
                  <Switch
                    checked={theme === "light"}
                    onCheckedChange={(checked) => handleThemeChange(checked ? "light" : "dark")}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">Use dark theme</p>
                  </div>
                  <Switch
                    checked={theme === "dark"}
                    onCheckedChange={(checked) => handleThemeChange(checked ? "dark" : "light")}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>System</Label>
                    <p className="text-sm text-muted-foreground">Follow system preference</p>
                  </div>
                  <Switch
                    checked={theme === "system"}
                    onCheckedChange={(checked) => handleThemeChange(checked ? "system" : "dark")}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Budget Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Budget Calculation
              </CardTitle>
              <p className="text-sm text-muted-foreground">Based on the 50/30/20 rule</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Monthly Income:</span>
                  <span className="text-sm font-medium text-success">
                    {formatCurrency(settings.monthlyIncome, settings.currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Fixed Expenses:</span>
                  <span className="text-sm font-medium text-destructive">
                    -{formatCurrency(totalFixedExpenses, settings.currency)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm">Remaining:</span>
                  <span className="text-sm font-medium">{formatCurrency(remainingAfterFixed, settings.currency)}</span>
                </div>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>• Wants (60%):</span>
                    <span>{formatCurrency(remainingAfterFixed * 0.6, settings.currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>• Savings (40%):</span>
                    <span>{formatCurrency(remainingAfterFixed * 0.4, settings.currency)}</span>
                  </div>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="font-medium">Suggested Daily Budget:</span>
                  <span className="font-bold text-accent text-lg">
                    {formatCurrency(suggestedDailyBudget, settings.currency).replace(/\.\d{2}$/, "")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>50/30/20 Rule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <strong className="text-success">50% Needs:</strong>
                <p className="text-muted-foreground">Essential expenses like rent, utilities, groceries</p>
              </div>
              <div>
                <strong className="text-accent">30% Wants:</strong>
                <p className="text-muted-foreground">Entertainment, dining out, hobbies</p>
              </div>
              <div>
                <strong className="text-warning">20% Savings:</strong>
                <p className="text-muted-foreground">Emergency fund, investments, debt repayment</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving} size="lg">
          {isSaving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
