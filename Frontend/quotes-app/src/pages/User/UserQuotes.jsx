import { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useQuotes } from '../../context/QuotesContext';
import { FiSearch, FiLogOut, FiCopy, FiHeart, FiVideo, FiImage, FiCompass, FiMessageSquare } from 'react-icons/fi';
import GlassCard from '../../components/Admin/GlassCard';
import SectionTitle from '../../components/Admin/SectionTitle';
import '../../styles/userQuotes.css';

const UserQuotes = () => {
  const { user, logout } = useAuth();
  const { quotes, loading } = useQuotes();
  const [searchPhrase, setSearchPhrase] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [likedQuotes, setLikedQuotes] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const categories = ['Inspirational', 'Life', 'Success', 'Motivational', 'Romantic', 'Love', 'Sad', 'Friendship', 'Funny'];

  const filteredQuotes = useMemo(() => {
    const query = searchPhrase.trim().toLowerCase();
    
    // 1. Filtering
    let result = quotes.filter((q) => {
      const matchSearch = !query || [q.title, q.author, q.category].some(val => val?.toLowerCase().includes(query));
      const matchCategory = !selectedCategory || q.category === selectedCategory;
      const matchFormat = selectedFormat === 'All' || q.type === selectedFormat;
      return matchSearch && matchCategory && matchFormat;
    });

    // 2. Sorting
    result = [...result].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt || b.id || 0) - new Date(a.createdAt || a.id || 0);
      } else if (sortBy === 'oldest') {
        return new Date(a.createdAt || a.id || 0) - new Date(b.createdAt || b.id || 0);
      } else if (sortBy === 'a-z') {
        return (a.title || '').localeCompare(b.title || '');
      } else if (sortBy === 'z-a') {
        return (b.title || '').localeCompare(a.title || '');
      }
      return 0;
    });

    return result;
  }, [quotes, searchPhrase, selectedCategory, selectedFormat, sortBy]);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleLike = (id) => {
    setLikedQuotes(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="user-quotes-container">
      {/* HEADER SECTION */}
      <header className="user-header">
        <div className="header-brand">
          <FiCompass className="brand-logo" />
          <span>QuoteVerse</span>
        </div>
        <div className="user-profile-menu">
          <div className="user-info-badge">
            <img src={user?.avatarUrl || "/Mikey.jpg"} alt="User Avatar" className="user-avatar" />
            <div className="user-meta-details">
              <span className="user-display-name">{user?.name || 'Reader'}</span>
              <span className="user-role-badge">Member</span>
            </div>
          </div>
          <button type="button" className="btn-logout-user" onClick={logout}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* SEARCH AND FILTER BAR */}
      <section className="search-filter-shell">
        <GlassCard className="search-filter-card">
          <div className="search-box-user">
            <FiSearch className="search-icon-user" />
            <input 
              type="text" 
              placeholder="Search quotes, authors, categories..." 
              value={searchPhrase}
              onChange={(e) => setSearchPhrase(e.target.value)}
            />
          </div>

          <div className="dropdowns-container">
            <div className="select-wrapper">
              <label htmlFor="category-select">Category</label>
              <select 
                id="category-select"
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="select-wrapper">
              <label htmlFor="format-select">Format</label>
              <select 
                id="format-select"
                value={selectedFormat} 
                onChange={(e) => setSelectedFormat(e.target.value)}
              >
                <option value="All">All Formats</option>
                <option value="Text">Text</option>
                <option value="Image">Image</option>
                <option value="Video">Video</option>
              </select>
            </div>

            <div className="select-wrapper">
              <label htmlFor="sort-select">Sort By</label>
              <select 
                id="sort-select"
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="a-z">A - Z</option>
                <option value="z-a">Z - A</option>
              </select>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* FEED CONTENT GRID */}
      <main className="quotes-feed-grid">
        {loading ? (
          <div className="feed-status-card">
            <h2>Discovering quotes...</h2>
          </div>
        ) : filteredQuotes.length === 0 ? (
          <div className="feed-status-card">
            <h2>No quotes found matching your search.</h2>
            <p>Check back later or try adjusting your search filters.</p>
          </div>
        ) : (
          <div className="feed-grid-layout">
            {filteredQuotes.map((quote) => {
              const isImage = quote.type === 'Image';
              const isVideo = quote.type === 'Video';
              const hasMedia = quote.mediaAsset?.url;

              return (
                <GlassCard key={quote.id} className="feed-quote-card">
                  <div className="feed-card-header">
                    <span className="feed-category-tag">{quote.category}</span>
                    <span className="feed-type-icon">
                      {isImage ? <FiImage /> : isVideo ? <FiVideo /> : <FiMessageSquare />}
                    </span>
                  </div>

                  <div className="feed-card-body">
                    {isVideo && hasMedia ? (
                      <div className="media-preview-container">
                        <video src={quote.mediaAsset.url} controls muted loop className="media-preview-element" />
                      </div>
                    ) : isImage && hasMedia ? (
                      <div className="media-preview-container">
                        <img src={quote.mediaAsset.url} alt="Quote media" className="media-preview-element" />
                      </div>
                    ) : null}

                    <p className={`feed-quote-text ${hasMedia ? 'with-media' : ''}`}>
                      "{quote.title}"
                    </p>
                    <span className="feed-quote-author">— {quote.author || 'Unknown'}</span>
                  </div>

                  <div className="feed-card-footer">
                    <button 
                      type="button" 
                      className={`feed-action-btn like ${likedQuotes[quote.id] ? 'liked' : ''}`}
                      onClick={() => handleLike(quote.id)}
                    >
                      <FiHeart className={likedQuotes[quote.id] ? 'heart-filled' : ''} />
                      <span>{likedQuotes[quote.id] ? 'Liked' : 'Like'}</span>
                    </button>
                    
                    <button 
                      type="button" 
                      className="feed-action-btn copy"
                      onClick={() => handleCopy(quote.title, quote.id)}
                    >
                      <FiCopy />
                      <span>{copiedId === quote.id ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default UserQuotes;
