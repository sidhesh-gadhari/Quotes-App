import { useEffect, useRef, useState, useMemo } from 'react';
import { FiHeart, FiBookmark, FiSend, FiCopy, FiDownload, FiEye, FiVolume2, FiVolumeX, FiEdit3, FiTrash2, FiCompass } from 'react-icons/fi';
import api from '../../api/axios';
import '../../styles/user/reelsViewer.css';

const ReelsViewer = ({
  quotes,
  user,
  savedQuotesMap,
  onLike,
  onSaveClick,
  onShareClick,
  onCopy,
  onDownload,
  isAdmin = false,
  onEdit,
  onDelete,
  onViewIncrement,
  onProfileClick,
  onFollowToggle,
  initialQuoteId,
  onLoadMore,
  hasMore = false,
  loadingMore = false
}) => {
  const initialIndex = useMemo(() => {
    if (!initialQuoteId) return 0;
    const idx = quotes.findIndex(q => (q.id || q._id)?.toString() === initialQuoteId.toString());
    return idx !== -1 ? idx : 0;
  }, [quotes, initialQuoteId]);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isMuted, setIsMuted] = useState(false);
  const [expandedIds, setExpandedIds] = useState(new Set());

  const toggleExpandCaption = (quoteId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(quoteId)) {
        next.delete(quoteId);
      } else {
        next.add(quoteId);
      }
      return next;
    });
  };

  const [viewedQuotes, setViewedQuotes] = useState(() => {
    try {
      const saved = localStorage.getItem('user_viewed_quotes');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });
  const [selectedCategory, setSelectedCategory] = useState('');
  const [localViews, setLocalViews] = useState({});
  const containerRef = useRef(null);
  const videoRefs = useRef({});

  // Initialize and sync local views count
  useEffect(() => {
    const viewsMap = {};
    quotes.forEach((q) => {
      const qId = q.id || q._id;
      viewsMap[qId] = q.views || 0;
    });
    setLocalViews(viewsMap);
  }, [quotes]);

  // Scroll to initial index on mount
  useEffect(() => {
    if (initialIndex > 0 && containerRef.current) {
      const timer = setTimeout(() => {
        if (containerRef.current) {
          const slideElement = containerRef.current.children[initialIndex];
          if (slideElement) {
            slideElement.scrollIntoView({ behavior: 'auto' });
          }
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [initialIndex]);

  // Filter quotes by category inside the Reels viewport
  const filteredReelQuotes = useMemo(() => {
    if (!selectedCategory) return quotes;
    return quotes.filter(q => q.category === selectedCategory);
  }, [quotes, selectedCategory]);

  // Reset scroll and index when category is switched
  useEffect(() => {
    setActiveIndex(0);
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [selectedCategory]);

  // Detect active reel on scroll & trigger prefetch for next batch
  const handleScroll = () => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const scrollPosition = container.scrollTop;
    const slideHeight = container.clientHeight;

    if (slideHeight === 0) return;

    const index = Math.round(scrollPosition / slideHeight);
    if (index !== activeIndex && index >= 0 && index < filteredReelQuotes.length) {
      setActiveIndex(index);
    }

    // Prefetch next 20 reels when within 3 reels of the end
    if (onLoadMore && hasMore && !loadingMore && index >= filteredReelQuotes.length - 3) {
      onLoadMore();
    }
  };

  // Prefetch trigger on activeIndex change
  useEffect(() => {
    if (onLoadMore && hasMore && !loadingMore && activeIndex >= filteredReelQuotes.length - 3) {
      onLoadMore();
    }
  }, [activeIndex, filteredReelQuotes.length, hasMore, loadingMore, onLoadMore]);

  // Play/Pause active video & mute state sync (fixes play/pause interruption AbortError)
  useEffect(() => {
    const activeQuote = filteredReelQuotes[activeIndex];
    const activeVideoId = activeQuote ? (activeQuote.id || activeQuote._id) : null;

    // Pause all INACTIVE videos
    Object.keys(videoRefs.current).forEach((key) => {
      if (key !== activeVideoId) {
        const video = videoRefs.current[key];
        if (video && !video.paused) {
          video.pause();
        }
      }
    });

    // Play active video if paused
    if (activeQuote && activeQuote.type === 'Video' && activeVideoId) {
      const video = videoRefs.current[activeVideoId];
      if (video) {
        video.muted = isMuted;
        if (video.paused) {
          video.play().catch(err => console.log('Autoplay blocked:', err));
        }
      }
    }
  }, [activeIndex, filteredReelQuotes, isMuted]);

  // Handle mute toggle
  const toggleMute = (e) => {
    e.stopPropagation();
    setIsMuted(prev => !prev);
  };

  // Increment views after 1s of visibility (persisted in localStorage to prevent reload duplication)
  useEffect(() => {
    if (isAdmin) return; // Never record views inside admin preview / emulator panel
    if (filteredReelQuotes.length === 0) return;
    const activeQuote = filteredReelQuotes[activeIndex];
    if (!activeQuote) return;
    const activeQuoteId = activeQuote.id || activeQuote._id;

    if (viewedQuotes.has(activeQuoteId)) return;

    const timer = setTimeout(async () => {
      try {
        await api.post(`/quotes/${activeQuoteId}/view`);
        setViewedQuotes(prev => {
          const next = new Set(prev);
          next.add(activeQuoteId);
          localStorage.setItem('user_viewed_quotes', JSON.stringify(Array.from(next)));
          return next;
        });

        // Increment locally in state immediately for real-time display
        setLocalViews(prev => ({
          ...prev,
          [activeQuoteId]: (prev[activeQuoteId] || 0) + 1
        }));

        if (onViewIncrement) {
          onViewIncrement(activeQuoteId);
        }
      } catch (err) {
        console.error('Failed to increment view count:', err);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [activeIndex, filteredReelQuotes, viewedQuotes, onViewIncrement]);

  return (
    <div className="reels-viewer-wrapper">
      {/* Category selector top floating dropdown */}
      <div className="reel-top-bar">
        <select
          className="reel-category-select"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {['Inspirational', 'Motivational', 'Life', 'Success', 'Love', 'Romantic', 'Sad', 'Friendship', 'Funny'].map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div
        className="reels-scroll-container"
        ref={containerRef}
        onScroll={handleScroll}
      >
        {filteredReelQuotes.length === 0 ? (
          <div className="reels-empty-container">
            <div className="reels-empty-card">
              <div className="reels-empty-icon-pulse">
                <FiCompass />
              </div>
              <h3>Quiet for Now</h3>
              <p>
                No {selectedCategory ? <strong>{selectedCategory}</strong> : 'matching'} quotes are available in this format right now.
              </p>
              <button
                type="button"
                className="reels-empty-reset-btn"
                onClick={() => setSelectedCategory('')}
              >
                Discover All Quotes
              </button>
            </div>
          </div>
        ) : (
          filteredReelQuotes.map((quote, index) => {
            const quoteId = quote.id || quote._id;
            const isImage = quote.type === 'Image';
            const isVideo = quote.type === 'Video';
            const hasMedia = quote.mediaAsset?.url;
            const isLiked = quote.likes?.includes(user?._id);
            const saveCategory = savedQuotesMap ? savedQuotesMap[quoteId] : null;
            const isSaved = !!saveCategory;
            const creatorName = quote.createdBy?.name || 'QuoteVerse Creator';
            const creatorInitial = creatorName.charAt(0).toUpperCase();
            const creatorId = quote.createdBy?._id || quote.createdBy;
            const likesCount = quote.likes?.length || 0;
            const savesCount = quote.saves || 0;
            const viewsCount = Math.max(
              localViews[quoteId] !== undefined ? localViews[quoteId] : (quote.views || 0),
              likesCount,
              savesCount
            );

            // Define dynamic backgrounds for text quotes
            const gradients = [
              'linear-gradient(135deg, #1e1b4b 0%, #311042 100%)',
              'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
              'linear-gradient(135deg, #180828 0%, #0c0414 100%)',
              'linear-gradient(135deg, #03001e 0%, #7303c0 50%, #ec38bc 100%)',
              'linear-gradient(135deg, #020024 0%, #090979 35%, #00d4ff 100%)'
            ];
            const textBg = gradients[index % gradients.length];

            return (
              <div key={quoteId} className="reel-slide">
                {/* Media Content */}
                <div className="reel-media-viewport" style={!hasMedia ? { background: textBg } : {}}>
                  {isVideo && hasMedia ? (
                    <>
                      <video
                        ref={el => videoRefs.current[quoteId] = el}
                        src={quote.mediaAsset.url}
                        className="reel-video-element"
                        loop
                        playsInline
                        muted={isMuted}
                        onClick={toggleMute}
                      />
                      <button type="button" className="reel-mute-btn" onClick={toggleMute}>
                        {isMuted ? <FiVolumeX /> : <FiVolume2 />}
                      </button>
                    </>
                  ) : isImage && hasMedia ? (
                    <img src={quote.mediaAsset.url} alt="Reel media" className="reel-image-element" />
                  ) : (
                    // Text Quote displayed as a glassmorphic Card Type
                    <div className="reel-text-only-container">
                      <div className="reel-text-card">
                        <span className="quote-quote-mark">“</span>
                        <p className="reel-text-quote-body">
                          {quote.title}
                        </p>
                        <span className="reel-text-quote-author">— {quote.author || 'Unknown'}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Details Overlay */}
                <div className="reel-bottom-details">
                  <div
                    className="reel-creator-info"
                    onClick={() => onProfileClick && onProfileClick(creatorId)}
                    style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                  >
                    <div className="reel-creator-avatar">
                      <span>{creatorInitial}</span>
                    </div>
                    <div className="reel-creator-text">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="reel-creator-name">{creatorName}</span>
                        {user && user._id !== creatorId && !user.following?.some(f => (f._id || f) === creatorId) && (
                          <button
                            type="button"
                            className="reel-follow-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onFollowToggle && onFollowToggle(creatorId);
                            }}
                          >
                            Follow
                          </button>
                        )}
                      </div>
                      <span className="reel-category-tag">{quote.category}</span>
                    </div>
                  </div>

                  {hasMedia && (
                    <div className="reel-caption">
                      {quote.title.length > 60 ? (
                        expandedIds.has(quoteId) ? (
                          <p>
                            "{quote.title}" — <strong>{quote.author || 'Unknown'}</strong>{' '}
                            <button
                              type="button"
                              className="reel-caption-more-btn"
                              onClick={() => toggleExpandCaption(quoteId)}
                            >
                              less
                            </button>
                          </p>
                        ) : (
                          <p>
                            "{quote.title.slice(0, 50)}..."{' '}
                            <button
                              type="button"
                              className="reel-caption-more-btn"
                              onClick={() => toggleExpandCaption(quoteId)}
                            >
                              ... more
                            </button>
                          </p>
                        )
                      ) : (
                        <p>"{quote.title}" — <strong>{quote.author || 'Unknown'}</strong></p>
                      )}
                    </div>
                  )}

                  {isSaved && (
                    <div className="reel-saved-tag">
                      Saved in {saveCategory}
                    </div>
                  )}
                </div>

                {/* Right Side Vertical Action Bar */}
                <div className="reel-action-bar">
                  {/* Views count display */}
                  <div className="reel-action-item views">
                    <div className="reel-action-icon-circle static">
                      <FiEye />
                    </div>
                    <span className="reel-action-label">{viewsCount}</span>
                  </div>

                  {/* Like Button */}
                  <button
                    type="button"
                    className={`reel-action-item btn-like ${isLiked ? 'active' : ''}`}
                    onClick={() => onLike(quoteId)}
                  >
                    <div className="reel-action-icon-circle">
                      <FiHeart className={isLiked ? 'heart-filled' : ''} />
                    </div>
                    <span className="reel-action-label">{likesCount}</span>
                  </button>

                  {/* Save Button */}
                  <button
                    type="button"
                    className={`reel-action-item btn-save ${isSaved ? 'active' : ''}`}
                    onClick={() => onSaveClick(quote)}
                  >
                    <div className="reel-action-icon-circle">
                      <FiBookmark className={isSaved ? 'bookmark-filled' : ''} />
                    </div>
                    <span className="reel-action-label">{isSaved ? 'Saved' : 'Save'}</span>
                  </button>

                  {/* Download Button */}
                  {hasMedia && (
                    <button
                      type="button"
                      className="reel-action-item btn-download"
                      onClick={() => onDownload(quote.mediaAsset.url, `${quote.category}_quote`, quote.type, quoteId)}
                    >
                      <div className="reel-action-icon-circle">
                        <FiDownload />
                      </div>
                      <span className="reel-action-label">Download</span>
                    </button>
                  )}

                  {/* Share Button */}
                  <button
                    type="button"
                    className="reel-action-item btn-share"
                    onClick={() => onShareClick(quote)}
                  >
                    <div className="reel-action-icon-circle">
                      <FiSend />
                    </div>
                    <span className="reel-action-label">Share</span>
                  </button>



                  {/* Admin Actions */}
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        className="reel-action-item admin btn-edit"
                        onClick={() => onEdit(quoteId)}
                      >
                        <div className="reel-action-icon-circle admin-edit">
                          <FiEdit3 />
                        </div>
                        <span className="reel-action-label">Edit</span>
                      </button>
                      <button
                        type="button"
                        className="reel-action-item admin btn-delete"
                        onClick={() => onDelete(quoteId)}
                      >
                        <div className="reel-action-icon-circle admin-delete">
                          <FiTrash2 />
                        </div>
                        <span className="reel-action-label">Delete</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
        {loadingMore && (
          <div className="reel-slide loading-more-reel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100%', flexDirection: 'column', gap: '12px' }}>
            <div className="status-spinner-small"></div>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', fontWeight: 500 }}>Loading more reels...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReelsViewer;
