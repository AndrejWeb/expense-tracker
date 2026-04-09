import { useState, useEffect, useCallback } from 'react';
import { useTransactionStore } from '../store/transactionStore';
import type { Transaction } from '../types';
import TransactionList from '../components/transactions/TransactionList';
import TransactionForm from '../components/transactions/TransactionForm';
import Modal from '../components/ui/Modal';

export default function Transactions() {
  const { fetchTransactions, createTransaction, updateTransaction, deleteTransaction } =
    useTransactionStore();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Transaction | null>(null);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleAdd = useCallback(() => {
    setEditingTransaction(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  }, []);

  const handleSubmit = async (data: Partial<Transaction>) => {
    if (editingTransaction) {
      await updateTransaction(editingTransaction._id, data);
    } else {
      await createTransaction(data);
    }
    setShowForm(false);
    setEditingTransaction(null);
  };

  const handleDelete = async () => {
    if (showDeleteConfirm) {
      await deleteTransaction(showDeleteConfirm._id);
      setShowDeleteConfirm(null);
    }
  };

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
        <p className="text-slate-500 mt-1">Track and manage your income and expenses</p>
      </div>

      <TransactionList onAdd={handleAdd} onEdit={handleEdit} />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingTransaction(null); }}
        title={editingTransaction ? 'Edit Transaction' : 'New Transaction'}
        size="md"
      >
        <TransactionForm
          transaction={editingTransaction}
          onSubmit={handleSubmit}
          onCancel={() => { setShowForm(false); setEditingTransaction(null); }}
        />
        {editingTransaction && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <button
              onClick={() => { setShowForm(false); setShowDeleteConfirm(editingTransaction); }}
              className="text-sm text-rose-600 hover:text-rose-700"
            >
              Delete this transaction
            </button>
          </div>
        )}
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        title="Delete Transaction"
        size="sm"
      >
        <p className="text-sm text-slate-600 mb-4">
          Are you sure you want to delete &quot;{showDeleteConfirm?.description}&quot;? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setShowDeleteConfirm(null)}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-sm bg-rose-600 text-white hover:bg-rose-700 rounded-lg"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
