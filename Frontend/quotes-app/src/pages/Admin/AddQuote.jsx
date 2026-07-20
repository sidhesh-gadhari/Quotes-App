import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  FiCpu 
} from 'react-icons/fi';
import '../../styles/admin/addQuote.css';
import { useQuotes } from '../../context/QuotesContext';

const AddQuote = () => {
  // Application UI States
  const [contentType, setContentType] = useState('text'); // 'text' | 'image' | 'video'
  const [category, setCategory] = useState('Inspirational');
  const [quoteText, setQuoteText] = useState('');
  const [author, setAuthor] = useState('');
  
  // Visibility States
  const [status, setStatus] = useState('Draft');
  const [visibility, setVisibility] = useState('Public');
  const [isFeatured, setIsFeatured] = useState(false);
  const [assetName, setAssetName] = useState('');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { addQuote } = useQuotes();

  const categories = [
    'Inspirational', 'Motivational', 'Love', 'Romantic', 
    'Sad', 'Life', 'Success', 'Friendship', 'Funny'
  ];

  const saveQuote = (nextStatus = status) => {
    if (contentType === 'text' && !quoteText.trim()) return;
    addQuote({ title: quoteText.trim() || assetName || `Untitled ${contentType} quote`, author: author.trim() || 'Unknown', category, status: nextStatus, visibility, featured: isFeatured, type: `${contentType[0].toUpperCase()}${contentType.slice(1)}` });
    navigate('/admin/manage-quotes');
  };

  return (
    <div className="add-quote-view">
      {/* Dynamic Header Component */}
      <PageHeader 
        title="Add New Quote" 
        subtitle="Create and publish quotes, images or videos."
        actions={
          <>
            <button type="button" className="action-btn" style={{ width: 'auto', padding: '0 1rem', fontSize: '0.8125rem' }} onClick={() => saveQuote('Draft')}>
              Save Draft
            </button>
            <button type="button" className="db-primary-btn" onClick={() => saveQuote('Published')} disabled={contentType === 'text' && !quoteText.trim()}>
              Publish Content
            </button>
          </>
        }
      />

      <div className="editor-grid-layout">
        {/* LEFT WORKSPACE PANEL */}
        <div className="editor-workspace">
          
          {/* SECTION 1: Type Selection */}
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

          {/* SECTION 2: Operational Data Inputs */}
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

            {/* Sub-Form Rendering via State Match */}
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
                    placeholder="e.g. Albert Einstein"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                </div>
              </div>
            )}

            {contentType === 'image' && (
              <button type="button" className="upload-placeholder-box" onClick={() => fileInputRef.current?.click()}>
                <FiUploadCloud className="upload-box-icon" />
                <h5>Drop your artwork image here</h5>
                <p>{assetName || 'Supports PNG, JPEG up to 10MB'}</p>
              </button>
            )}

            {contentType === 'video' && (
              <button type="button" className="upload-placeholder-box video-variant" onClick={() => fileInputRef.current?.click()}>
                <FiUploadCloud className="upload-box-icon" />
                <h5>Upload high-fidelity video file</h5>
                <p>{assetName || 'Supports MP4, WebM up to 50MB'}</p>
              </button>
            )}
          </GlassCard>

          {/* SECTION 3: Content Parameters Configuration */}
          <GlassCard>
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

        </div>

        <input ref={fileInputRef} className="sr-only" type="file" accept={contentType === 'video' ? 'video/mp4,video/webm' : 'image/png,image/jpeg'} onChange={(event) => setAssetName(event.target.files?.[0]?.name ?? '')} />

        {/* RIGHT LIVE PREVIEW PANEL */}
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
                    ~ {author || 'Unknown Author'}
                  </span>
                </div>
              )}

              {contentType === 'image' && (
                <div className="preview-asset-mockup">
                  <FiImage style={{ fontSize: '32px', color: 'var(--text-muted)' }} />
                  <p>Image Preview</p>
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
    </div>
  );
};

export default AddQuote;
