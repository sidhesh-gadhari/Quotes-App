import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/Admin/PageHeader';
import GlassCard from '../../components/Admin/GlassCard';
import SectionTitle from '../../components/Admin/SectionTitle';
import { 
  FiType, 
  FiImage, 
  FiVideo, 
  FiInfo, 
  FiEye, 
  FiSliders, 
  FiUploadCloud, 
  FiCpu,
  FiHash,
  FiAlertCircle
} from 'react-icons/fi';
import { useQuotes } from '../../context/QuotesContext';
import '../../styles/admin/editQuote.css';

const EditQuote = () => {
  const { id } = useParams();
  const { quotes, updateQuote } = useQuotes();
  const navigate = useNavigate();
  const quote = quotes.find((item) => item.id === id);

  // Modal visibility trigger state
  const [showModal, setShowModal] = useState(false);

  const [contentType, setContentType] = useState(() => quote?.type.toLowerCase() ?? 'text');
  const [category, setCategory] = useState(() => quote?.category ?? 'Life');
  const [quoteText, setQuoteText] = useState(() => quote?.title ?? '');
  const [author, setAuthor] = useState(() => quote?.author ?? 'Unknown');
  
  // Visibility and Control States
  const [status, setStatus] = useState(() => quote?.status ?? 'Published');
  const [visibility, setVisibility] = useState(() => quote?.visibility ?? 'Public');
  const [isFeatured, setIsFeatured] = useState(() => Boolean(quote?.featured));

  const saveQuote = (nextStatus = status) => {
    if (!quote || (contentType === 'text' && !quoteText.trim())) return;
    updateQuote(id, { title: quoteText.trim() || quoteText, author: author.trim() || 'Unknown', category, status: nextStatus, visibility, featured: isFeatured, type: `${contentType[0].toUpperCase()}${contentType.slice(1)}` });
    setShowModal(false);
    navigate('/admin/manage-quotes');
  };

  if (!quote) return <p>Quote not found.</p>;

  const categories = [
    'Inspirational', 'Motivational', 'Love', 'Romantic', 
    'Sad', 'Life', 'Success', 'Friendship', 'Funny'
  ];

  return (
    <div className="add-quote-view">
      {/* Top Page Header Reused */}
      <PageHeader 
        title="Edit Quote" 
        subtitle="Update and manage your content."
        actions={
          <>
            <button type="button" className="action-btn" style={{ width: 'auto', padding: '0 1rem', fontSize: '0.8125rem' }} onClick={() => navigate('/admin/manage-quotes')}>
              Cancel
            </button>
            <button type="button" className="action-btn" style={{ width: 'auto', padding: '0 1rem', fontSize: '0.8125rem' }} onClick={() => saveQuote('Draft')}>
              Save Draft
            </button>
            <button type="button" className="db-primary-btn" onClick={() => setShowModal(true)}>
              Update Quote
            </button>
          </>
        }
      />

      <div className="editor-grid-layout">
        {/* LEFT WORKSPACE PANELS */}
        <div className="editor-workspace">
          
          {/* CONTENT TYPE SELECTOR */}
          <GlassCard style={{ marginBottom: 'var(--space-md)' }}>
            <SectionTitle 
              icon={<FiCpu />} 
              title="Content Type" 
              description="Choose the content type." 
            />
            <div className="type-selection-row">
              <button 
                type="button" 
                className={`type-select-card ${contentType === 'text' ? 'active' : ''}`}
                onClick={() => setContentType('text')}
              >
                <FiType className="type-icon" />
                <h4>Text Quote</h4>
              </button>

              <button 
                type="button" 
                className={`type-select-card ${contentType === 'image' ? 'active' : ''}`}
                onClick={() => setContentType('image')}
              >
                <FiImage className="type-icon" />
                <h4>Image Quote</h4>
              </button>

              <button 
                type="button" 
                className={`type-select-card ${contentType === 'video' ? 'active' : ''}`}
                onClick={() => setContentType('video')}
              >
                <FiVideo className="type-icon" />
                <h4>Video Quote</h4>
              </button>
            </div>
          </GlassCard>

          {/* QUOTE INFORMATION WORKSPACE */}
          <GlassCard style={{ marginBottom: 'var(--space-md)' }}>
            <SectionTitle 
              icon={<FiInfo />} 
              title="Quote Information" 
              description="Provide quote details." 
            />
            
            <div className="form-group-element">
              <label htmlFor="quote-category">Category</label>
              <select 
                id="quote-category"
                className="form-input-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sub-Form Context Switching */}
            {contentType === 'text' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
                <div className="form-group-element">
                  <label htmlFor="quote-body">Quote Text</label>
                  <textarea 
                    id="quote-body" 
                    className="form-input-control" 
                    rows="4" 
                    placeholder="Enter the core quote statement here..."
                    value={quoteText}
                    onChange={(e) => setQuoteText(e.target.value)}
                  />
                </div>
                <div className="form-group-element">
                  <label htmlFor="quote-author">Author Name</label>
                  <input 
                    id="quote-author"
                    type="text" 
                    className="form-input-control" 
                    placeholder="e.g. Unknown"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                </div>
              </div>
            )}

            {contentType === 'image' && (
              <div className="cms-edit-media-block">
                <div className="cms-media-preview-frame">
                  <img 
                    src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=500&auto=format&fit=crop&q=60" 
                    alt="Current upload asset" 
                  />
                </div>
                <div className="upload-placeholder-box" style={{ marginTop: 0, flex: 1 }}>
                  <FiUploadCloud className="upload-box-icon" />
                  <h5>Replace Current Image</h5>
                  <p>Drop new artwork to update</p>
                </div>
              </div>
            )}

            {contentType === 'video' && (
              <div className="cms-edit-media-block">
                <div className="cms-media-preview-frame video-tint">
                  <FiVideo style={{ fontSize: '24px', color: 'var(--accent-blue)' }} />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>active_stream.mp4</span>
                </div>
                <div className="upload-placeholder-box style-video" style={{ marginTop: 0, flex: 1 }}>
                  <FiUploadCloud className="upload-box-icon" />
                  <h5>Replace Current Video</h5>
                  <p>Select a replacement MP4 or WebM stream</p>
                </div>
              </div>
            )}
          </GlassCard>

          {/* VISIBILITY CONTROLS OPTION PANEL */}
          <GlassCard style={{ marginBottom: 'var(--space-md)' }}>
            <SectionTitle 
              icon={<FiSliders />} 
              title="Visibility Options" 
              description="Configure visibility." 
            />
            
            <div className="options-control-row">
              <div className="form-group-element">
                <label>Status</label>
                <div className="segmented-switch">
                  <button 
                    type="button" 
                    className={status === 'Draft' ? 'active' : ''} 
                    onClick={() => setStatus('Draft')}
                  >
                    Draft
                  </button>
                  <button 
                    type="button" 
                    className={status === 'Published' ? 'active' : ''} 
                    onClick={() => setStatus('Published')}
                  >
                    Published
                  </button>
                </div>
              </div>

              <div className="form-group-element">
                <label>Visibility</label>
                <div className="segmented-switch">
                  <button 
                    type="button" 
                    className={visibility === 'Public' ? 'active' : ''} 
                    onClick={() => setVisibility('Public')}
                  >
                    Public
                  </button>
                  <button 
                    type="button" 
                    className={visibility === 'Private' ? 'active' : ''} 
                    onClick={() => setVisibility('Private')}
                  >
                    Private
                  </button>
                </div>
              </div>
            </div>

            <div className="checkbox-wrapper-row">
              <input 
                id="feat-chk"
                type="checkbox" 
                checked={isFeatured} 
                onChange={(e) => setIsFeatured(e.target.checked)} 
              />
              <label htmlFor="feat-chk">Feature this quote</label>
            </div>
          </GlassCard>

          {/* BOTTOM QUICK ACTIONS BAR */}
          <div className="cms-editor-bottom-bar">
            <button type="button" className="action-btn" style={{ width: 'auto', padding: '0 1.5rem' }} onClick={() => navigate('/admin/manage-quotes')}>
              Cancel
            </button>
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button type="button" className="action-btn" style={{ width: 'auto', padding: '0 1.5rem' }} onClick={() => saveQuote('Draft')}>
                Save Draft
              </button>
              <button type="button" className="db-primary-btn" onClick={() => setShowModal(true)}>
                Update Quote
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT STICKY PREVIEW CANVAS */}
        <div className="editor-preview-sticky">
          <SectionTitle 
            icon={<FiEye />} 
            title="Live Preview" 
            description="Live preview." 
          />
          
          <GlassCard className="live-preview-canvas">
            <span className="preview-badge-category">{category}</span>
            
            <div className="preview-display-engine">
              {contentType === 'text' && (
                <div className="text-preview-layout">
                  <p className="preview-main-quote">
                    "{quoteText || 'Enter your quote text here...'}"
                  </p>
                  <span className="preview-main-author">
                    — {author || 'Unknown Author'}
                  </span>
                </div>
              )}

              {contentType === 'image' && (
                <div className="preview-asset-mockup overflow-hidden">
                  <img 
                    src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=500&auto=format&fit=crop&q=60" 
                    alt="Live preview"
                    className="preview-image-node"
                  />
                </div>
              )}

              {contentType === 'video' && (
                <div className="preview-asset-mockup video-tint">
                  <FiVideo style={{ fontSize: '32px', color: 'var(--text-muted)' }} />
                  <p>Video Preview</p>
                </div>
              )}
            </div>
            
            <div className="preview-footer-metadata">
              <span>Status: <strong>{status}</strong></span>
              <span>Access: <strong>{visibility}</strong></span>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* COMPONENT: UI-ONLY CONFIRMATION OVERLAY MODAL */}
      {showModal && (
        <div className="cms-modal-overlay" role="presentation">
          <div className="cms-modal-frame" role="dialog" aria-modal="true" aria-labelledby="update-quote-title">
            <div className="cms-modal-header">
              <div className="modal-alert-icon"><FiAlertCircle /></div>
              <h3 id="update-quote-title">Update Quote?</h3>
            </div>
            <p className="cms-modal-body">
              Are you sure you want to save these changes?
            </p>
            <div className="cms-modal-actions">
              <button 
                type="button" 
                className="action-btn" 
                style={{ width: 'auto', padding: '0 16px', height: '36px' }}
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="db-primary-btn" 
                style={{ height: '36px', padding: '0 20px' }}
                onClick={saveQuote}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditQuote;
