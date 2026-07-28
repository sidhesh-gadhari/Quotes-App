import { createContext, useContext, useMemo, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const QuotesContext = createContext(null);

export function QuotesProvider({ children }) {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchQuotes = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      const response = await api.get('/quotes');
      setQuotes(response.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch quotes:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  const addQuote = useCallback(async (quoteData) => {
    try {
      const response = await api.post('/quotes', quoteData);
      const newQuote = response.data?.data;
      if (newQuote) {
        const formattedQuote = { ...newQuote, id: newQuote._id };
        setQuotes((current) => [formattedQuote, ...current]);
        return formattedQuote;
      }
    } catch (error) {
      console.error('Failed to add quote:', error);
      throw error.response?.data || error;
    }
  }, []);

  const updateQuote = useCallback(async (id, changes) => {
    try {
      const response = await api.put(`/quotes/${id}`, changes);
      const updated = response.data?.data;
      if (updated) {
        const formattedQuote = { ...updated, id: updated._id };
        setQuotes((current) =>
          current.map((q) => ((q.id || q._id) === id ? formattedQuote : q))
        );
        return formattedQuote;
      }
    } catch (error) {
      console.error('Failed to update quote:', error);
      throw error.response?.data || error;
    }
  }, []);

  const deleteQuote = useCallback(async (id) => {
    try {
      await api.delete(`/quotes/${id}`);
      setQuotes((current) => current.filter((q) => (q.id || q._id) !== id));
    } catch (error) {
      console.error('Failed to delete quote:', error);
      throw error.response?.data || error;
    }
  }, []);

  const toggleLikeQuote = useCallback(async (id) => {
    try {
      const response = await api.put(`/quotes/${id}/like`);
      const updated = response.data?.data;
      if (updated) {
        const formattedQuote = { ...updated, id: updated._id };
        setQuotes((current) =>
          current.map((q) => ((q.id || q._id) === id ? formattedQuote : q))
        );
        return formattedQuote;
      }
    } catch (error) {
      console.error('Failed to toggle like:', error);
      throw error.response?.data || error;
    }
  }, []);

  const toggleSaveQuote = useCallback(async (id, category) => {
    try {
      const response = await api.put(`/quotes/${id}/save`, { category });
      return response.data?.data;
    } catch (error) {
      console.error('Failed to toggle save:', error);
      throw error.response?.data || error;
    }
  }, []);

  const incrementQuoteViewsLocally = useCallback((id) => {
    setQuotes((current) =>
      current.map((q) => ((q.id || q._id) === id ? { ...q, views: (q.views || 0) + 1 } : q))
    );
  }, []);

  const mappedQuotes = useMemo(() => {
    return quotes.map((q) => ({ ...q, id: q.id || q._id }));
  }, [quotes]);

  const value = useMemo(() => ({
    quotes: mappedQuotes,
    loading,
    addQuote,
    updateQuote,
    deleteQuote,
    toggleLikeQuote,
    toggleSaveQuote,
    refetchQuotes: fetchQuotes,
    incrementQuoteViewsLocally
  }), [mappedQuotes, loading, addQuote, updateQuote, deleteQuote, toggleLikeQuote, toggleSaveQuote, fetchQuotes, incrementQuoteViewsLocally]);

  return <QuotesContext.Provider value={value}>{children}</QuotesContext.Provider>;
}

export function useQuotes() {
  const context = useContext(QuotesContext);
  if (!context) throw new Error('useQuotes must be used within a QuotesProvider');
  return context;
}
