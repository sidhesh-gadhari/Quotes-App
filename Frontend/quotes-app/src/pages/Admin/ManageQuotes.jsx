import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/Admin/PageHeader';
import SearchBar from '../../components/Admin/SearchBar';
import FilterBar from '../../components/Admin/FilterBar';
import QuoteCard from '../../components/Admin/QuoteCard';
import EmptyState from '../../components/Admin/EmptyState';
import GlassCard from '../../components/Admin/GlassCard';
import api from '../../api/axios';
import '../../styles/admin/manageQuotes.css';
import { useQuotes } from '../../context/QuotesContext';

const ManageQuotes = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [searchPhrase, setSearchPhrase] = useState('');
  const [filters, setFilters] = useState({ category: '', status: '', type: '', sort: '' });
  const { quotes, deleteQuote } = useQuotes();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await api.get('/settings');
        const settings = response.data?.data;
        if (settings?.dashboardPreferences?.defaultLayoutView) {
          setViewMode(settings.dashboardPreferences.defaultLayoutView);
        }
      } catch (error) {
        console.error('Failed to load settings in ManageQuotes:', error);
      }
    }
    loadSettings();
  }, []);

  const filteredQuotes = useMemo(() => {
    const query = searchPhrase.trim().toLowerCase();
    const matchingQuotes = quotes.filter((quote) =>
      (!query || [quote.title, quote.author, quote.category].some((value) => value.toLowerCase().includes(query))) &&
      (!filters.category || quote.category === filters.category) &&
      (!filters.status || quote.status === filters.status) &&
      (!filters.type || quote.type === filters.type),
    );
    return [...matchingQuotes].sort((a, b) => {
      if (filters.sort === 'A-Z') return a.title.localeCompare(b.title);
      if (filters.sort === 'Z-A') return b.title.localeCompare(a.title);
      return filters.sort === 'Oldest' ? a.id.localeCompare(b.id) : b.id.localeCompare(a.id);
    });
  }, [filters, quotes, searchPhrase]);

  const handleDelete = (id) => {
    if (window.confirm('Delete this quote? This cannot be undone.')) deleteQuote(id);
  };

  return (
    <div className="manage-quotes-view">
      <PageHeader 
        title="Manage Quotes"
        subtitle="Search, organize and manage your published content."
        actions={
          <button type="button" className="db-primary-btn" onClick={() => navigate('/admin/add-quote')}>
            + Add Quote
          </button>
        }
      />

      {/* Unified Search and Filter Toolbar Panel */}
      <GlassCard className="cms-toolbar-panel">
        <SearchBar value={searchPhrase} onChange={setSearchPhrase} />
        <FilterBar viewMode={viewMode} setViewMode={setViewMode} filters={filters} onFilterChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))} />
      </GlassCard>

      {/* Conditional Rendering Switch */}
      {filteredQuotes.length === 0 ? (
        <EmptyState onAddQuote={() => navigate('/admin/add-quote')} />
      ) : viewMode === 'grid' ? (
        <div className="cms-grid-layout">
          {filteredQuotes.map((quote) => (
            <QuoteCard 
              key={quote.id}
              {...quote}
              title={quote.title}
              author={quote.author}
              category={quote.category}
              status={quote.status}
              type={quote.type}
              createdAt={quote.createdAt}
              isTableView={false}
              onView={(id) => navigate(`/admin/edit-quote/${id}`)}
              onEdit={(id) => navigate(`/admin/edit-quote/${id}`)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <GlassCard className="cms-table-container-card">
          <div className="cms-table-wrapper">
            <table className="cms-data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Quote Details</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuotes.map((quote) => (
                  <QuoteCard 
                    key={quote.id}
                    {...quote}
                    title={quote.title}
                    author={quote.author}
                    category={quote.category}
                    status={quote.status}
                    type={quote.type}
                    createdAt={quote.createdAt}
                    isTableView={true}
                    onView={(id) => navigate(`/admin/edit-quote/${id}`)}
                    onEdit={(id) => navigate(`/admin/edit-quote/${id}`)}
                    onDelete={handleDelete}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
};

export default ManageQuotes;
