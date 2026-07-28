import { FiGrid, FiList, FiVideo } from 'react-icons/fi';

const FilterBar = ({ viewMode, setViewMode, filters, onFilterChange }) => {
  const categories = ['Inspirational', 'Motivational', 'Life', 'Success', 'Love', 'Romantic', 'Sad', 'Friendship', 'Funny'];
  const statuses = ['Published', 'Draft', 'Private'];
  const types = ['Text', 'Image', 'Video'];
  const sorts = ['Newest', 'Oldest', 'A-Z', 'Z-A'];

  return (
    <div className="filter-bar-cms">
      <div className="filters-select-group">
        <select className="filter-select-control" value={filters.category} onChange={(event) => onFilterChange('category', event.target.value)} aria-label="Filter by category">
          <option value="">All Categories</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>

        <select className="filter-select-control" value={filters.status} onChange={(event) => onFilterChange('status', event.target.value)} aria-label="Filter by status">
          <option value="">All Statuses</option>
          {statuses.map(st => <option key={st} value={st}>{st}</option>)}
        </select>

        <select className="filter-select-control" value={filters.type} onChange={(event) => onFilterChange('type', event.target.value)} aria-label="Filter by content type">
          <option value="">All Types</option>
          {types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        <select className="filter-select-control" value={filters.sort} onChange={(event) => onFilterChange('sort', event.target.value)} aria-label="Sort quotes">
          <option value="">Sort By</option>
          {sorts.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="view-toggle-container">
        <button 
          type="button" 
          className={`toggle-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
          onClick={() => setViewMode('grid')}
          aria-label="Switch to Grid View"
        >
          <FiGrid />
        </button>
        <button 
          type="button" 
          className={`toggle-view-btn ${viewMode === 'table' ? 'active' : ''}`}
          onClick={() => setViewMode('table')}
          aria-label="Switch to Table View"
        >
          <FiList />
        </button>
        <button 
          type="button" 
          className={`toggle-view-btn ${viewMode === 'reels' ? 'active' : ''}`}
          onClick={() => setViewMode('reels')}
          aria-label="Switch to Reels View"
        >
          <FiVideo />
        </button>
      </div>
    </div>
  );
};

export default FilterBar;
