import { useState } from 'react'
import { useAppState } from '@/state/AppStateContext'
import type { TransactionType } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatDate, todayISO } from '@/lib/date'
import { Trash2, Plus } from 'lucide-react'

function monthKey(date: string) {
  return date.slice(0, 7)
}

export function Finance() {
  const { state, update } = useAppState()
  const [date, setDate] = useState(todayISO())
  const [type, setType] = useState<TransactionType>('income')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [note, setNote] = useState('')
  const [linkedTo, setLinkedTo] = useState('none')

  const linkOptions = [
    { value: 'none', label: 'No link' },
    ...state.themePages.map((p) => ({ value: p.id, label: p.name })),
    ...state.clients.map((c) => ({ value: c.id, label: c.name })),
    { value: 'personal', label: 'Personal Brand' },
  ]

  function addTransaction() {
    if (!amount || !category.trim()) return
    update((d) => ({
      ...d,
      transactions: [
        {
          id: crypto.randomUUID(),
          date,
          type,
          amount: Number(amount),
          category: category.trim(),
          note: note || undefined,
          linkedTo: linkedTo === 'none' ? undefined : linkedTo,
        },
        ...d.transactions,
      ],
    }))
    setAmount('')
    setCategory('')
    setNote('')
  }

  function deleteTransaction(id: string) {
    update((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }))
  }

  const sorted = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date))
  const sum = (type: TransactionType, list = state.transactions) =>
    list.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0)

  const thisMonth = state.transactions.filter((t) => monthKey(t.date) === monthKey(todayISO()))
  const monthIncome = sum('income', thisMonth)
  const monthExpense = sum('expense', thisMonth)
  const allIncome = sum('income')
  const allExpense = sum('expense')

  function linkLabel(linkedTo?: string) {
    return linkOptions.find((o) => o.value === linkedTo)?.label
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">Finance — Money In / Out</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-semibold text-green-500">₹{monthIncome.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Income this month</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-semibold text-red-500">₹{monthExpense.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Expenses this month</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-semibold">₹{(monthIncome - monthExpense).toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Net this month</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-semibold">₹{(allIncome - allExpense).toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Net all-time</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Log Transaction</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Select
              value={type}
              onValueChange={(v) => setType(String(v) as TransactionType)}
              items={{ income: 'Income', expense: 'Expense' }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input type="number" placeholder="Amount (₹)" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Input placeholder="Category (e.g. Client payment, Ad spend)" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Select
              value={linkedTo}
              onValueChange={(v) => setLinkedTo(String(v ?? 'none'))}
              items={Object.fromEntries(linkOptions.map((o) => [o.value, o.label]))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {linkOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Button className="w-full" onClick={addTransaction}>
            <Plus className="mr-1 h-4 w-4" /> Add Transaction
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          {sorted.length === 0 && <p className="text-sm text-muted-foreground">No transactions logged yet.</p>}
          <div className="space-y-1.5">
            {sorted.map((t) => (
              <div key={t.id} className="group flex items-center justify-between rounded-md border p-2.5 text-sm">
                <div>
                  <span className={t.type === 'income' ? 'font-medium text-green-500' : 'font-medium text-red-500'}>
                    {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString()}
                  </span>{' '}
                  <span className="text-muted-foreground">{t.category}</span>
                  {linkLabel(t.linkedTo) && (
                    <span className="ml-1 text-xs text-muted-foreground">· {linkLabel(t.linkedTo)}</span>
                  )}
                  {t.note && <div className="text-xs text-muted-foreground">{t.note}</div>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">{formatDate(t.date)}</span>
                  <button
                    onClick={() => deleteTransaction(t.id)}
                    className="opacity-0 text-muted-foreground hover:text-destructive group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
