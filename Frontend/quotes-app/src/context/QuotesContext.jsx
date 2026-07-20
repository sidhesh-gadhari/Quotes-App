import { createContext, useContext, useMemo, useState } from 'react';

const QuotesContext = createContext(null);

const initialQuotes = [
  { id: '1', title: 'Dream Big', author: 'Unknown', category: 'Inspirational', status: 'Published', visibility: 'Public', type: 'Text', createdAt: 'Today', featured: true },
  { id: '2', title: 'Believe in Yourself', author: 'Anonymous', category: 'Motivational', status: 'Published', visibility: 'Public', type: 'Text', createdAt: '10 minutes ago', featured: false },
  { id: '3', title: 'Sunrise Skyline Artwork', author: 'Admin Studio', category: 'Life', status: 'Draft', visibility: 'Public', type: 'Image', createdAt: 'Today', featured: false },
  { id: '4', title: 'Stay Strong Through Storms', author: 'Marcus Aurelius', category: 'Success', status: 'Private', visibility: 'Private', type: 'Text', createdAt: 'Yesterday', featured: false },
  { id: '5', title: 'Love Deeply And Wildly', author: 'Rumi', category: 'Romantic', status: 'Published', visibility: 'Public', type: 'Video', createdAt: 'Yesterday', featured: true },
  { id: '6', title: 'Focus on Execution', author: 'Unknown', category: 'Success', status: 'Published', visibility: 'Public', type: 'Text', createdAt: '2 days ago', featured: false },
];

export function QuotesProvider({ children }) {
  const [quotes, setQuotes] = useState(initialQuotes);

  const value = useMemo(() => ({
    quotes,
    addQuote: (quote) => setQuotes((current) => [{ ...quote, id: crypto.randomUUID(), createdAt: 'Just now' }, ...current]),
    updateQuote: (id, changes) => setQuotes((current) => current.map((quote) => quote.id === id ? { ...quote, ...changes } : quote)),
    deleteQuote: (id) => setQuotes((current) => current.filter((quote) => quote.id !== id)),
  }), [quotes]);

  return <QuotesContext.Provider value={value}>{children}</QuotesContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useQuotes() {
  const context = useContext(QuotesContext);
  if (!context) throw new Error('useQuotes must be used within a QuotesProvider');
  return context;
}
