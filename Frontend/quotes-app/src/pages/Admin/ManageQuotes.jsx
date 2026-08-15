import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/Admin/PageHeader';
import SearchBar from '../../components/Admin/SearchBar';
import FilterBar from '../../components/Admin/FilterBar';
import QuoteCard from '../../components/Admin/QuoteCard';
import EmptyState from '../../components/Admin/EmptyState';
import GlassCard from '../../components/Admin/GlassCard';
import ReelsViewer from '../../components/Shared/ReelsViewer';
import api from '../../api/axios';
import '../../styles/admin/manageQuotes.css';
import { useQuotes } from '../../context/QuotesContext';
import { toast } from 'react-hot-toast';

const ManageQuotes = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [searchPhrase, setSearchPhrase] = useState('');
  const [filters, setFilters] = useState({ category: '', status: '', type: '', sort: '' });
  const { quotes, deleteQuote } = useQuotes();
  const navigate = useNavigate();

  const [cardsPerPageLimit, setCardsPerPageLimit] = useState(12);
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await api.get('/settings');
        const settings = response.data?.data;
        if (settings?.dashboardPreferences) {
          if (settings.dashboardPreferences.defaultLayoutView) setViewMode(settings.dashboardPreferences.defaultLayoutView);
          if (settings.dashboardPreferences.cardsPerPage) setCardsPerPageLimit(settings.dashboardPreferences.cardsPerPage);
        }
      } catch (error) {
        console.error('Failed to load settings in ManageQuotes:', error);
      }
    }
    loadSettings();
  }, []);

  const filteredQuotes = useMemo(() => {
    setCurrentPage(1); // Reset page on filter change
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

  const totalPages = Math.ceil(filteredQuotes.length / cardsPerPageLimit) || 1;
  const paginatedQuotes = useMemo(() => {
    const start = (currentPage - 1) * cardsPerPageLimit;
    return filteredQuotes.slice(start, start + cardsPerPageLimit);
  }, [filteredQuotes, currentPage, cardsPerPageLimit]);

  const handleDelete = (id) => {
    if (deletingId) return;

    toast((t) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 500, color: '#fff' }}>
          Delete this quote? This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button
            onClick={() => toast.dismiss(t.id)}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'var(--text-secondary)',
              padding: '4px 10px',
              borderRadius: '4px',
              fontSize: '0.75rem',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                setDeletingId(id);
                await deleteQuote(id);
                toast.success('Quote deleted successfully!');
              } catch (error) {
                console.error('Failed to delete quote:', error);
                toast.error('Failed to delete quote.');
              } finally {
                setDeletingId(null);
              }
            }}
            style={{
              background: '#ef4444',
              border: 'none',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: '4px',
              fontSize: '0.75rem',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Delete
          </button>
        </div>
      </div>
    ), {
      duration: 8000,
      position: 'top-center',
      style: {
        background: '#1f2937',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '12px 16px',
        color: '#fff',
        borderRadius: '8px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)'
      }
    });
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
          {paginatedQuotes.map((quote) => (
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
      ) : viewMode === 'reels' ? (
        <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: '1rem' }}>
          <ReelsViewer
            quotes={filteredQuotes.filter(q => q.type === 'Image' || q.type === 'Video')}
            user={null}
            savedQuotesMap={{}}
            onLike={() => {}}
            onSaveClick={() => {}}
            onShareClick={() => {}}
            onCopy={() => {}}
            onDownload={() => {}}
            isAdmin={true}
            onEdit={(id) => navigate(`/admin/edit-quote/${id}`)}
            onDelete={handleDelete}
            onViewIncrement={() => {}}
          />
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
                {paginatedQuotes.map((quote) => (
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

      {/* Pagination Controls */}
      {filteredQuotes.length > cardsPerPageLimit && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px' }}>
          <button 
            type="button" 
            className="action-btn" 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          >
            Previous
          </button>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Page {currentPage} of {totalPages} ({filteredQuotes.length} Total Quotes, {cardsPerPageLimit} Per Page)
          </span>
          <button 
            type="button" 
            className="action-btn" 
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ManageQuotes;
