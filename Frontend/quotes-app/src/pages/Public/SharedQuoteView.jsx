import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiCopy, FiDownload } from 'react-icons/fi';
import api from '../../api/axios';
import '../../styles/user/sharedQuoteView.css';

const SharedQuoteView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchSharedQuote() {
      try {
        setLoading(true);
        const response = await api.get(`/quotes/share/${id}`);
        setQuote(response.data?.data || null);

        // Also trigger view count increment if not already viewed in this browser session
        try {
          const viewed = JSON.parse(localStorage.getItem('user_viewed_quotes') || '[]');
          if (!viewed.includes(id)) {
            api.post(`/quotes/${id}/view`).catch(e => console.error("Failed to increment views on share view:", e));
            viewed.push(id);
            localStorage.setItem('user_viewed_quotes', JSON.stringify(viewed));
          }
        } catch (e) {
          api.post(`/quotes/${id}/view`).catch(e => console.error("Failed to increment views on share view:", e));
        }
      } catch (err) {
        console.error('Failed to load shared quote:', err);
        setError('The shared quote could not be found or is private.');
      } finally {
        setLoading(false);
      }
    }
    fetchSharedQuote();
  }, [id]);

  const handleCopy = () => {
    if (!quote) return;
    navigator.clipboard.writeText(`"${quote.title}" — ${quote.author || 'Unknown'}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!quote || !quote.mediaAsset?.url) return;
    try {
      const response = await fetch(quote.mediaAsset.url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      const ext = quote.type === 'Video' ? 'mp4' : 'jpg';
      link.download = `quote_${quote.category}_${Date.now()}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Failed to download media:', err);
      window.open(quote.mediaAsset.url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="shared-view-container loading">
        <div className="shared-spinner"></div>
        <p>Loading shared quote...</p>
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className="shared-view-container error">
        <div className="shared-error-card">
          <h2>Shared Quote Unavailable</h2>
          <p>{error || 'Something went wrong.'}</p>
          <button type="button" className="shared-cta-btn" onClick={() => navigate('/login')}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const isImage = quote.type === 'Image';
  const isVideo = quote.type === 'Video';
  const hasMedia = quote.mediaAsset?.url;
  const creatorName = quote.createdBy?.name || 'Soulful Scroll Creator';
  const creatorInitial = creatorName.charAt(0).toUpperCase();

  // Dynamic background gradients for text quotes
  const gradients = [
    'linear-gradient(135deg, #1e1b4b 0%, #311042 100%)',
    'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
    'linear-gradient(135deg, #180828 0%, #0c0414 100%)'
  ];
  const textBg = gradients[0];

  return (
    <div className="shared-view-container">
      {/* Brand Header */}
      <header className="shared-header">
        <div className="shared-brand" onClick={() => navigate('/login')}>
          <img src="/logo.png" alt="Soulful Scroll Logo" className="shared-brand-logo" />
          <span>Soulful Scroll</span>
        </div>
        <button type="button" className="shared-login-link-btn" onClick={() => navigate('/login')}>
          Sign In
        </button>
      </header>

      <main className="shared-main-content">
        {/* Mockup Smartphone Container */}
        <div className="shared-phone-frame">
          <div className="shared-phone-notch"></div>
          <div className="shared-phone-screen" style={!hasMedia ? { background: textBg } : {}}>
            {/* Reel Content */}
            <div className="shared-reel-viewport">
              {isVideo && hasMedia ? (
                <video src={quote.mediaAsset.url} className="shared-media-element" controls autoPlay loop muted playsInline />
              ) : isImage && hasMedia ? (
                <img src={quote.mediaAsset.url} alt="Shared media" className="shared-media-element" />
              ) : (
                <div className="shared-text-quote-box">
                  <span className="shared-quote-mark">“</span>
                  <p className="shared-quote-text">{quote.title}</p>
                  <p className="shared-quote-author">— {quote.author || 'Unknown'}</p>
                </div>
              )}
            </div>

            {/* Quote details overlay */}
            <div className="shared-quote-details">
              <div className="shared-creator-profile">
                <div className="shared-avatar">
                  <span>{creatorInitial}</span>
                </div>
                <div className="shared-meta">
                  <span className="shared-username">{creatorName}</span>
                  <span className="shared-category">{quote.category}</span>
                </div>
              </div>

              {hasMedia && (
                <div className="shared-caption">
                  <p>"{quote.title}" — <strong>{quote.author || 'Unknown'}</strong></p>
                </div>
              )}
            </div>

            {/* Actions stack */}
            <div className="shared-actions-bar">
              <button type="button" className="shared-action-btn" onClick={handleCopy}>
                <div className="shared-icon-circle">
                  <FiCopy />
                </div>
                <span className="shared-action-label">{copied ? 'Copied!' : 'Copy'}</span>
              </button>

              {hasMedia && (
                <button type="button" className="shared-action-btn" onClick={handleDownload}>
                  <div className="shared-icon-circle">
                    <FiDownload />
                  </div>
                  <span className="shared-action-label">Save</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Call To Action Block */}
        <div className="shared-cta-section">
          <h2>Loved this quote?</h2>
          <p>Join Soulful Scroll to create, save, and share your own dynamic quotes with mutual friends!</p>
          <div className="shared-cta-buttons">
            <button type="button" className="shared-cta-btn primary" onClick={() => navigate('/register')}>
              Create Free Account
            </button>
            <button type="button" className="shared-cta-btn secondary" onClick={() => navigate('/login')}>
              Log In
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SharedQuoteView;
