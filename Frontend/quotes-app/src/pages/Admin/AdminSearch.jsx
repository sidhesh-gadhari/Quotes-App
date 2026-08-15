import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { FiSearch, FiUser, FiShield } from 'react-icons/fi';
import GlassCard from '../../components/Admin/GlassCard';
import PageHeader from '../../components/Admin/PageHeader';
import '../../styles/user/userSearch.css';
import '../../styles/user/userProfileView.css';
import '../../styles/admin/pages.css';

const AdminSearch = () => {
  const navigate = useNavigate();
  const { user: currentUser, updateUserFields } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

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

  const handleFollowToggle = async (e, targetId) => {
    e.stopPropagation(); // Stop navigation click
    if (followLoading) return;
    try {
      setFollowLoading(true);
      const response = await api.put(`/auth/users/${targetId}/follow`);
      const followData = response.data?.data;
      if (followData) {
        updateUserFields(followData.currentUser);
      }
    } catch (err) {
      console.error('Failed to toggle follow status:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  // Helper check for follow status
  const isFollowingUser = (targetId) => {
    return currentUser?.following?.some(f => (f._id || f) === targetId);
  };

  // Group users into Admins (Admin, Senior Editor, Editor) and Friends (Viewer)
  const admins = users.filter(u => u.role && u.role !== 'Viewer');
  const friends = users.filter(u => !u.role || u.role === 'Viewer');

  return (
    <div className="admin-search-view" style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 0.5rem' }}>
      <PageHeader 
        title="Find Creators & Friends"
        subtitle="Search and connect with other quote writers, site administrators, and viewers."
      />

      {/* Large search input bar */}
      <div className="search-input-shell" style={{ marginBottom: '2rem' }}>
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
                admins.map(user => {
                  const isFollowing = isFollowingUser(user._id);
                  const isSelf = user._id === currentUser?._id;

                  return (
                    <GlassCard 
                      key={user._id} 
                      className="user-search-card clickable"
                      onClick={() => navigate(`/admin/user/${user._id}`)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '2.5rem',
                          height: '2.5rem',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1rem',
                          fontWeight: 'bold',
                          color: '#fff'
                        }}>
                          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div className="user-card-details" style={{ display: 'flex', flexDirection: 'column' }}>
                          <span className="user-card-name" style={{ color: '#fff', fontWeight: 600 }}>{user.name}</span>
                          <span className="user-card-role admin-tag" style={{ width: 'fit-content' }}>{user.role}</span>
                        </div>
                      </div>

                      {/* Direct follow action */}
                       {!isSelf && (
                        <button
                          type="button"
                          className={`btn-profile-follow ${isFollowing ? 'following' : ''}`}
                          onClick={(e) => handleFollowToggle(e, user._id)}
                          disabled={followLoading}
                          style={{
                            padding: '0.35rem 1rem',
                            fontSize: '0.75rem',
                            boxShadow: isFollowing ? 'none' : '0 4px 12px rgba(0, 149, 246, 0.2)'
                          }}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                      )}
                    </GlassCard>
                  );
                })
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
                friends.map(user => {
                  const isFollowing = isFollowingUser(user._id);
                  const isSelf = user._id === currentUser?._id;

                  return (
                    <GlassCard 
                      key={user._id} 
                      className="user-search-card clickable"
                      onClick={() => navigate(`/admin/user/${user._id}`)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '2.5rem',
                          height: '2.5rem',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1rem',
                          fontWeight: 'bold',
                          color: '#fff'
                        }}>
                          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div className="user-card-details" style={{ display: 'flex', flexDirection: 'column' }}>
                          <span className="user-card-name" style={{ color: '#fff', fontWeight: 600 }}>{user.name}</span>
                          <span className="user-card-role friend-tag" style={{ width: 'fit-content' }}>Member</span>
                        </div>
                      </div>

                      {/* Direct follow action */}
                       {!isSelf && (
                        <button
                          type="button"
                          className={`btn-profile-follow ${isFollowing ? 'following' : ''}`}
                          onClick={(e) => handleFollowToggle(e, user._id)}
                          disabled={followLoading}
                          style={{
                            padding: '0.35rem 1rem',
                            fontSize: '0.75rem',
                            boxShadow: isFollowing ? 'none' : '0 4px 12px rgba(0, 149, 246, 0.2)'
                          }}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                      )}
                    </GlassCard>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSearch;
