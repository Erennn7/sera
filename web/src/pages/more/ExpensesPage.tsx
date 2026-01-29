import React, { useState, useEffect } from 'react';
import { Plus, Wallet, TrendingDown, User, Calendar } from 'lucide-react';
import { api } from '@/api/client';
import { Card, Button, Input, Select, Modal, Badge, LoadingSpinner, EmptyState } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import type { Expense } from '@/types';
import { format } from 'date-fns';

const expenseCategories = {
  fixed: [
    { value: 'rent', label: 'Rent' },
    { value: 'electricity', label: 'Electricity' },
    { value: 'water', label: 'Water' },
    { value: 'internet', label: 'Internet' },
    { value: 'phone', label: 'Phone' },
  ],
  variable: [
    { value: 'supplies', label: 'Supplies' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'salary', label: 'Staff Salary' },
    { value: 'other', label: 'Other' },
  ],
  withdrawal: [
    { value: 'owner', label: 'Owner Withdrawal' },
  ],
};

export function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<{
    fixedExpenses: number;
    variableExpenses: number;
    ownerWithdrawals: number;
    totalBusinessExpenses: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Add expense modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [expenseType, setExpenseType] = useState<'fixed' | 'variable' | 'withdrawal'>('variable');
  const [expenseCategory, setExpenseCategory] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDescription, setExpenseDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadExpenses();
    loadSummary();
  }, []);

  const loadExpenses = async () => {
    try {
      const month = new Date().getMonth() + 1;
      const year = new Date().getFullYear();
      const { expenses: data } = await api.getExpenses({ month, year });
      setExpenses(data as Expense[]);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      const data = await api.getMonthlySummary();
      setSummary(data as typeof summary);
    } catch (error) {
      console.error('Failed to load summary:', error);
    }
  };

  const handleAddExpense = async () => {
    if (!expenseCategory || !expenseAmount) return;
    
    setIsSubmitting(true);
    try {
      await api.createExpense({
        type: expenseType,
        category: expenseCategory,
        amount: parseFloat(expenseAmount),
        description: expenseDescription,
      });
      setShowAddModal(false);
      setExpenseCategory('');
      setExpenseAmount('');
      setExpenseDescription('');
      loadExpenses();
      loadSummary();
    } catch (error) {
      console.error('Failed to add expense:', error);
      alert(error instanceof Error ? error.message : 'Failed to add expense');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCategoryOptions = () => {
    return expenseCategories[expenseType];
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        title="Expenses"
        subtitle={format(new Date(), 'MMMM yyyy')}
        showBack
        action={
          <Button
            variant="primary"
            icon={<Plus className="w-5 h-5" />}
            onClick={() => setShowAddModal(true)}
          >
            Add Expense
          </Button>
        }
      />

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <p className="text-sm text-rose-500">Fixed</p>
            <p className="text-xl font-display font-semibold text-rose-900">
              ₹{summary.fixedExpenses.toLocaleString()}
            </p>
          </Card>
          <Card>
            <p className="text-sm text-rose-500">Variable</p>
            <p className="text-xl font-display font-semibold text-rose-900">
              ₹{summary.variableExpenses.toLocaleString()}
            </p>
          </Card>
          <Card>
            <p className="text-sm text-rose-500">Withdrawals</p>
            <p className="text-xl font-display font-semibold text-gold-500">
              ₹{summary.ownerWithdrawals.toLocaleString()}
            </p>
          </Card>
          <Card>
            <p className="text-sm text-rose-500">Total Business</p>
            <p className="text-xl font-display font-semibold text-error-400">
              ₹{summary.totalBusinessExpenses.toLocaleString()}
            </p>
          </Card>
        </div>
      )}

      {/* Expenses List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : expenses.length > 0 ? (
        <div className="space-y-3">
          {expenses.map(expense => (
            <Card key={expense._id} className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl ${
                expense.type === 'withdrawal' ? 'bg-gold-100' : 'bg-rose-100'
              }`}>
                {expense.type === 'withdrawal' ? (
                  <User className="w-5 h-5 text-gold-500" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-rose-400" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-rose-900 capitalize">{expense.category}</p>
                {expense.description && (
                  <p className="text-sm text-rose-500 truncate">{expense.description}</p>
                )}
              </div>

              <div className="text-right">
                <p className={`font-semibold ${
                  expense.type === 'withdrawal' ? 'text-gold-500' : 'text-error-400'
                }`}>
                  ₹{expense.amount.toLocaleString()}
                </p>
                <p className="text-xs text-rose-500">
                  {format(new Date(expense.date), 'dd MMM')}
                </p>
              </div>

              <Badge variant={expense.type === 'fixed' ? 'default' : expense.type === 'variable' ? 'warning' : 'success'}>
                {expense.type}
              </Badge>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Wallet className="w-8 h-8 text-rose-400" />}
          title="No expenses this month"
          description="Start tracking your expenses"
          action={{
            label: 'Add Expense',
            onClick: () => setShowAddModal(true)
          }}
        />
      )}

      {/* Add Expense Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Expense"
        size="sm"
      >
        <div className="space-y-4">
          {/* Type Selector */}
          <div>
            <label className="label">Type</label>
            <div className="flex gap-2">
              {(['fixed', 'variable', 'withdrawal'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setExpenseType(type);
                    setExpenseCategory('');
                  }}
                  className={`flex-1 py-2 rounded-xl font-medium capitalize transition-colors ${
                    expenseType === type
                      ? 'bg-rose-300 text-white'
                      : 'bg-rose-100 text-rose-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <Select
            label="Category"
            value={expenseCategory}
            onChange={(e) => setExpenseCategory(e.target.value)}
            options={[
              { value: '', label: 'Select category...' },
              ...getCategoryOptions(),
            ]}
          />

          <Input
            label="Amount (₹)"
            type="number"
            value={expenseAmount}
            onChange={(e) => setExpenseAmount(e.target.value)}
            placeholder="Enter amount"
          />

          <Input
            label="Description (optional)"
            value={expenseDescription}
            onChange={(e) => setExpenseDescription(e.target.value)}
            placeholder="e.g., Electricity bill for January"
          />

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              isLoading={isSubmitting}
              onClick={handleAddExpense}
            >
              Add Expense
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
