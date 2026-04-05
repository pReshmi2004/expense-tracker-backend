import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { expenseAPI } from '../utils/api';

const DEFAULT_FILTERS = { category: '', type: '', search: '', startDate: '', endDate: '' };

export function useExpenses() {
  const [expenses, setExpenses]   = useState([]);
  const [filters,  setFilters]    = useState(DEFAULT_FILTERS);
  const [loading,  setLoading]    = useState(false);
  const [total,    setTotal]      = useState(0);
  const [page,     setPage]       = useState(1);
  const LIMIT = 20;

  const fetchExpenses = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const params = { ...filters, ...overrides, page, limit: LIMIT };
      // Remove empty params
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const { data } = await expenseAPI.getAll(params);
      setExpenses(data.data);
      setTotal(data.total);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const addExpense = async (formData) => {
    const { data } = await expenseAPI.create(formData);
    setExpenses((prev) => [data.data, ...prev]);
    setTotal((t) => t + 1);
    toast.success('Transaction added');
    return data.data;
  };

  const updateExpense = async (id, formData) => {
    const { data } = await expenseAPI.update(id, formData);
    setExpenses((prev) => prev.map((e) => (e._id === id ? data.data : e)));
    toast.success('Transaction updated');
    return data.data;
  };

  const deleteExpense = async (id) => {
    await expenseAPI.remove(id);
    setExpenses((prev) => prev.filter((e) => e._id !== id));
    setTotal((t) => t - 1);
    toast.success('Deleted');
  };

  const applyFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const resetFilters = () => { setFilters(DEFAULT_FILTERS); setPage(1); };

  return {
    expenses, loading, total, page, setPage, filters,
    applyFilter, resetFilters,
    addExpense, updateExpense, deleteExpense,
    refresh: fetchExpenses,
  };
}
