import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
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
import api from '../../api/axios';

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
  
  const [status, setStatus] = useState(() => quote?.status ?? 'Published');
  const [visibility, setVisibility] = useState(() => quote?.visibility ?? 'Public');
  const [isFeatured, setIsFeatured] = useState(() => Boolean(quote?.featured));

  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [assetName, setAssetName] = useState(() => quote?.mediaAsset?.url ? quote.mediaAsset.url.split('/').pop() : '');
  const [previewUrl, setPreviewUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [maxImageSizeLimit, setMaxImageSizeLimit] = useState(5);
  const [maxVideoSizeLimit, setMaxVideoSizeLimit] = useState(25);
  const [allowedFormatsLimit, setAllowedFormatsLimit] = useState(['JPEG', 'PNG', 'MP4']);

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await api.get('/settings');
        const settings = response.data?.data;
        if (settings?.uploadPreferences) {
          setMaxImageSizeLimit(settings.uploadPreferences.maxImageSizeInMB || 5);
          setMaxVideoSizeLimit(settings.uploadPreferences.maxVideoSizeInMB || 25);
          if (Array.isArray(settings.uploadPreferences.allowedAssetFormats) && settings.uploadPreferences.allowedAssetFormats.length > 0) {
            setAllowedFormatsLimit(settings.uploadPreferences.allowedAssetFormats);
          }
        }
      } catch (error) {
        console.error('Failed to load settings limits in EditQuote:', error);
      }
    }
    loadSettings();
  }, []);

  const handleContentTypeChange = (type) => {
    setContentType(type);
    setSelectedFile(null);
    setAssetName('');
    setPreviewUrl('');
  };

  const saveQuote = async (nextStatus = status) => {
    if (isSubmitting || !quote) return;
    if (contentType === 'text' && !quoteText.trim()) return;

    const finalStatus = typeof nextStatus === 'string' ? nextStatus : status;
    let mediaAssetData = quote.mediaAsset || { url: null, publicId: null, format: null, sizeInBytes: null };

    try {
      setIsSubmitting(true);
      if (contentType !== 'text' && selectedFile) {
        const isVideo = contentType === 'video';
        const sizeLimitMB = isVideo ? maxVideoSizeLimit : maxImageSizeLimit;
        const sizeLimitBytes = sizeLimitMB * 1024 * 1024;
        if (selectedFile.size > sizeLimitBytes) {
          toast.error(`The selected ${contentType} file is too large! Maximum allowed size is ${sizeLimitMB}MB (configured in Settings).`);
          return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', selectedFile);

        const response = await api.post('/quotes/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        if (response.data?.data?.url) {
          mediaAssetData = {
            url: response.data.data.url,
            publicId: response.data.data.publicId || null,
            format: response.data.data.format || response.data.data.mimetype || null,
            sizeInBytes: response.data.data.size || null
          };
        }
        setIsUploading(false);
      } else if (contentType !== 'text' && !quote.mediaAsset?.url && !selectedFile) {
        toast.error(`Please select a ${contentType} file to upload.`);
        return;
      }

      await updateQuote(id, {
        title: quoteText.trim() || assetName || `Untitled ${contentType} quote`,
        author: author.trim() || 'Unknown',
        category,
        status: finalStatus,
        visibility,
        featured: isFeatured,
        type: `${contentType[0].toUpperCase()}${contentType.slice(1)}`,
        mediaAsset: mediaAssetData
      });
      setShowModal(false);
      navigate('/admin/manage-quotes');
    } catch (error) {
      console.error('File upload or update failed:', error);
      setIsUploading(false);
      toast.error(error?.message || 'Failed to update quote.');
    } finally {
      setIsSubmitting(false);
    }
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
            <button type="button" className="action-btn" style={{ width: 'auto', padding: '0 1rem', fontSize: '0.8125rem' }} onClick={() => navigate('/admin/manage-quotes')} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="button" className="action-btn" style={{ width: 'auto', padding: '0 1rem', fontSize: '0.8125rem' }} onClick={() => saveQuote('Draft')} disabled={isUploading || isSubmitting}>
              Save Draft
            </button>
            <button type="button" className="db-primary-btn" onClick={() => setShowModal(true)} disabled={isUploading || isSubmitting}>
              {isUploading ? "Uploading..." : isSubmitting ? "Updating..." : "Update Quote"}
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
                onClick={() => handleContentTypeChange('text')}
              >
                <FiType className="type-icon" />
                <h4>Text Quote</h4>
              </button>
 
              <button 
                type="button" 
                className={`type-select-card ${contentType === 'image' ? 'active' : ''}`}
                onClick={() => handleContentTypeChange('image')}
              >
                <FiImage className="type-icon" />
                <h4>Image Quote</h4>
              </button>
 
              <button 
                type="button" 
                className={`type-select-card ${contentType === 'video' ? 'active' : ''}`}
                onClick={() => handleContentTypeChange('video')}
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

            {contentType !== 'text' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px', marginBottom: '16px' }}>
                <div className="form-group-element">
                  <label htmlFor="quote-title">Title / Caption</label>
                  <input 
                    id="quote-title"
                    type="text" 
                    className="form-input-control" 
                    placeholder={`e.g. My ${contentType} quote caption`}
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
                    src={previewUrl || quote.mediaAsset?.url || "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=500&auto=format&fit=crop&q=60"} 
                    alt="Current upload asset" 
                  />
                </div>
                <button type="button" className="upload-placeholder-box" style={{ marginTop: 0, flex: 1 }} onClick={() => fileInputRef.current?.click()}>
                  <FiUploadCloud className="upload-box-icon" />
                  <h5>Replace Current Image</h5>
                  <p>{assetName || 'Drop new artwork to update'}</p>
                </button>
              </div>
            )}

            {contentType === 'video' && (
              <div className="cms-edit-media-block">
                <div className="cms-media-preview-frame video-tint">
                  <FiVideo style={{ fontSize: '24px', color: 'var(--accent-blue)' }} />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{assetName || 'active_stream.mp4'}</span>
                </div>
                <button type="button" className="upload-placeholder-box style-video" style={{ marginTop: 0, flex: 1 }} onClick={() => fileInputRef.current?.click()}>
                  <FiUploadCloud className="upload-box-icon" />
                  <h5>Replace Current Video</h5>
                  <p>{assetName || 'Select a replacement MP4 or WebM stream'}</p>
                </button>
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

        <input 
          ref={fileInputRef} 
          className="sr-only" 
          type="file" 
          accept={contentType === 'video' ? 'video/mp4,video/webm' : 'image/png,image/jpeg'} 
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              const ext = file.name.split('.').pop().toUpperCase();
              const isAllowed = allowedFormatsLimit.some(fmt => fmt.replace('.', '').toUpperCase() === ext);
              if (!isAllowed) {
                toast.error(`File format .${ext} is not allowed based on Settings upload preferences (Allowed: ${allowedFormatsLimit.join(', ')}).`);
                event.target.value = '';
                return;
              }
              setAssetName(file.name);
              setSelectedFile(file);
              setPreviewUrl(URL.createObjectURL(file));
            }
          }} 
        />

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
                <div className="preview-asset-mockup overflow-hidden" style={{ height: '100%' }}>
                  {(previewUrl || quote.mediaAsset?.url) ? (
                    <img 
                      src={previewUrl || quote.mediaAsset?.url} 
                      alt="Live preview"
                      className="preview-image-node"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <>
                      <FiImage style={{ fontSize: '32px', color: 'var(--text-muted)' }} />
                      <p>Image Preview</p>
                    </>
                  )}
                </div>
              )}

              {contentType === 'video' && (
                <div className="preview-asset-mockup video-tint overflow-hidden" style={{ height: '100%' }}>
                  {(previewUrl || quote.mediaAsset?.url) ? (
                    <video 
                      src={previewUrl || quote.mediaAsset?.url} 
                      controls
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <>
                      <FiVideo style={{ fontSize: '32px', color: 'var(--text-muted)' }} />
                      <p>Video Preview</p>
                    </>
                  )}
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
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="db-primary-btn" 
                style={{ height: '36px', padding: '0 20px' }}
                onClick={saveQuote}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Updating..." : "Update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditQuote;
