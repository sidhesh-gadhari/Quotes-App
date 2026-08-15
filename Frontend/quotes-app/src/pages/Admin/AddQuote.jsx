import { useRef, useState, useEffect } from 'react';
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
import toast from 'react-hot-toast';
import '../../styles/admin/addQuote.css';
import { useQuotes } from '../../context/QuotesContext';
import api from '../../api/axios';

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
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [maxImageSizeLimit, setMaxImageSizeLimit] = useState(5);
  const [maxVideoSizeLimit, setMaxVideoSizeLimit] = useState(25);
  const [allowedFormatsLimit, setAllowedFormatsLimit] = useState(['JPEG', 'PNG', 'MP4']);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { addQuote } = useQuotes();

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await api.get('/settings');
        const settings = response.data?.data;
        if (settings?.quoteDefaults) {
          if (settings.quoteDefaults.defaultStatus) setStatus(settings.quoteDefaults.defaultStatus);
          if (settings.quoteDefaults.defaultVisibility) setVisibility(settings.quoteDefaults.defaultVisibility);
          if (settings.quoteDefaults.defaultCategory) setCategory(settings.quoteDefaults.defaultCategory);
          if (typeof settings.quoteDefaults.isFeaturedDefault === 'boolean') setIsFeatured(settings.quoteDefaults.isFeaturedDefault);
        }
        if (settings?.uploadPreferences) {
          setMaxImageSizeLimit(settings.uploadPreferences.maxImageSizeInMB || 5);
          setMaxVideoSizeLimit(settings.uploadPreferences.maxVideoSizeInMB || 25);
          if (Array.isArray(settings.uploadPreferences.allowedAssetFormats) && settings.uploadPreferences.allowedAssetFormats.length > 0) {
            setAllowedFormatsLimit(settings.uploadPreferences.allowedAssetFormats);
          }
        }
      } catch (error) {
        console.error('Failed to load settings limits in AddQuote:', error);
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

  const categories = [
    'Inspirational', 'Motivational', 'Love', 'Romantic',
    'Sad', 'Life', 'Success', 'Friendship', 'Funny'
  ];

  const saveQuote = async (nextStatus = status) => {
    if (isSubmitting) return;
    if (contentType === 'text' && !quoteText.trim()) return;
    if (contentType !== 'text' && !selectedFile) {
      toast.error(`Please select a ${contentType} file to upload.`);
      return;
    }

    let mediaAssetData = { url: null, publicId: null, format: null, sizeInBytes: null };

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
      }

      await addQuote({
        title: quoteText.trim() || assetName || `Untitled ${contentType} quote`,
        author: author.trim() || 'Unknown',
        category,
        status: nextStatus,
        visibility,
        featured: isFeatured,
        type: `${contentType[0].toUpperCase()}${contentType.slice(1)}`,
        mediaAsset: mediaAssetData
      });
      toast.success(nextStatus === 'Published' ? 'Quote published successfully!' : 'Quote saved as draft!');
      navigate('/admin/manage-quotes');
    } catch (error) {
      console.error('File upload or save failed:', error);
      setIsUploading(false);
      toast.error(error?.message || 'Failed to save quote.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-quote-view">
      {/* Dynamic Header Component */}
      <PageHeader
        title="Add New Quote"
        subtitle="Create and publish quotes, images or videos."
        actions={
          <>
            <button type="button" className="action-btn" style={{ width: 'auto', padding: '0 1rem', fontSize: '0.8125rem' }} onClick={() => saveQuote('Draft')} disabled={isUploading || isSubmitting}>
              Save Draft
            </button>
            <button type="button" className="db-primary-btn" onClick={() => saveQuote('Published')} disabled={(contentType === 'text' && !quoteText.trim()) || isUploading || isSubmitting}>
              {isUploading ? "Uploading..." : isSubmitting ? "Publishing..." : "Publish Content"}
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
              <button type="button" className="upload-placeholder-box" onClick={() => fileInputRef.current?.click()}>
                <FiUploadCloud className="upload-box-icon" />
                <h5>Drop your artwork image here</h5>
                <p>{assetName || 'Supports PNG, JPEG up to 15MB'}</p>
              </button>
            )}

            {contentType === 'video' && (
              <button type="button" className="upload-placeholder-box video-variant" onClick={() => fileInputRef.current?.click()}>
                <FiUploadCloud className="upload-box-icon" />
                <h5>Upload high-fidelity video file</h5>
                <p>{assetName || 'Supports MP4, WebM up to 40MB'}</p>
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
                <div className="preview-asset-mockup overflow-hidden" style={{ height: '100%' }}>
                  {previewUrl ? (
                    <img
                      src={previewUrl}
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
                  {previewUrl ? (
                    <video
                      src={previewUrl}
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
    </div>
  );
};

export default AddQuote;
