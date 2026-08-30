import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { FiSearch, FiUser, FiMail, FiShield, FiX, FiCheck } from 'react-icons/fi';
import GlassCard from '../../components/Admin/GlassCard';
import '../../styles/user/userSearch.css';

const UserSearch = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Debounced search trigger
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await api.get('/auth/users/search', {
          params: { q: searchQuery }
        });
        setUsers(response.data?.data || []);
      } catch (error) {
        console.error('Failed to search users:', error);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Group users into Admins (Admin, Senior Editor, Editor) and Friends (Viewer)
  const admins = users.filter(u => u.role && u.role !== 'Viewer');
  const friends = users.filter(u => !u.role || u.role === 'Viewer');

  return (
    <div className="search-section-container">
      <div className="search-section-header">
        <h1 className="search-title">Community & Creator Search</h1>
        <p className="search-subtitle">Discover quote generators, site administrators, editors, and other members of Soulful Scroll.</p>
      </div>

      {/* Large search input bar */}
      <div className="search-input-shell">
        <FiSearch className="search-bar-icon" />
        <input
          type="text"
          placeholder="Search by name, email or bio info..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-bar-element"
        />
        {loading && <div className="search-spinner"></div>}
      </div>

      {!searchQuery.trim() ? (
        <div className="search-idle-state">
          <FiSearch className="idle-search-icon" />
          <h3>Find Creators & Friends</h3>
          <p>Search for specific administrators, creators, or other members by typing their names or email addresses above.</p>
        </div>
      ) : (
        <div className="search-results-grid">
          {/* Creator Admins Column */}
          <div className="results-column">
            <div className="column-header">
              <FiShield className="column-icon admin-color" />
              <h2>Quote Generator Admins ({admins.length})</h2>
            </div>
            <div className="user-cards-list">
              {admins.length === 0 ? (
                <p className="empty-column-text">No administrators found.</p>
              ) : (
                admins.map(user => (
                  <GlassCard
                    key={user._id}
                    className="user-search-card clickable"
                    onClick={() => navigate(`/quotes/user/${user._id}`)}
                  >
                    <img src={user.avatarUrl || "/Mikey.jpg"} alt={user.name} className="user-card-avatar" />
                    <div className="user-card-details">
                      <span className="user-card-name">{user.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="user-card-role admin-tag">{user.role}</span>
                        {currentUser?.following?.some(f => (f._id || f) === user._id) && (
                          <span className="user-card-following-badge">Following</span>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                ))
              )}
            </div>
          </div>

          {/* Readers & Friends Column */}
          <div className="results-column">
            <div className="column-header">
              <FiUser className="column-icon friend-color" />
              <h2>Readers & Friends ({friends.length})</h2>
            </div>
            <div className="user-cards-list">
              {friends.length === 0 ? (
                <p className="empty-column-text">No other members found.</p>
              ) : (
                friends.map(user => (
                  <GlassCard
                    key={user._id}
                    className="user-search-card clickable"
                    onClick={() => navigate(`/quotes/user/${user._id}`)}
                  >
                    <img src={user.avatarUrl || "/Mikey.jpg"} alt={user.name} className="user-card-avatar" />
                    <div className="user-card-details">
                      <span className="user-card-name">{user.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="user-card-role friend-tag">Member</span>
                        {currentUser?.following?.some(f => (f._id || f) === user._id) && (
                          <span className="user-card-following-badge">Following</span>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserSearch;
