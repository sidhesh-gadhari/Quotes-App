import { FiEye, FiEdit3, FiTrash2, FiType, FiImage, FiVideo, FiHeart } from 'react-icons/fi';
import StatusBadge from './StatusBadge';

const formatISTDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }) + ' IST';
};

const QuoteCard = ({ id, title, category, status, type, createdAt, author, isTableView, onView, onEdit, onDelete, mediaAsset, likes, views }) => {
  const getTypeIcon = () => {
    switch (type?.toLowerCase()) {
      case 'image': return <FiImage />;
      case 'video': return <FiVideo />;
      default: return <FiType />;
    }
  };

  const formattedDate = formatISTDate(createdAt);
  const likesCount = likes?.length || 0;
  const viewsCount = Math.max(views || 0, likesCount);

  if (isTableView) {
    return (
      <tr className="cms-table-row">
        <td>
          <span className="cms-type-tag">
            {getTypeIcon()}
            <span>{type}</span>
          </span>
        </td>
        <td className="cms-table-title-cell" style={{ maxWidth: '280px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '6px', overflow: 'hidden', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--text-muted)' }}>
              {type?.toLowerCase() === 'image' && mediaAsset?.url ? (
                <img src={mediaAsset.url} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : type?.toLowerCase() === 'video' && mediaAsset?.url ? (
                <div style={{ width: '100%', height: '100%', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <video src={mediaAsset.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ) : (
                getTypeIcon()
              )}
            </div>
            <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
              <div className="cms-title-text" style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '100%' }} title={title}>{title}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '2px' }}>
                <span className="cms-sub-text" style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{author}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f87171', fontSize: '0.75rem', fontWeight: 600 }}>
                  <FiHeart style={{ fill: 'rgba(239, 68, 68, 0.2)' }} /> {likesCount}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#60a5fa', fontSize: '0.75rem', fontWeight: 600 }}>
                  <FiEye /> {viewsCount}
                </span>
              </div>
            </div>
          </div>
        </td>
        <td>
          <span className="cms-cat-tag">{category}</span>
        </td>
        <td>
          <StatusBadge status={status} />
        </td>
        <td className="cms-time-cell">{formattedDate}</td>
        <td>
          <div className="cms-actions-cell">
            <button type="button" className="cms-action-icon-btn view" aria-label={`View ${title}`} onClick={() => onView(id)}><FiEye /></button>
            <button type="button" className="cms-action-icon-btn edit" aria-label={`Edit ${title}`} onClick={() => onEdit(id)}><FiEdit3 /></button>
            <button type="button" className="cms-action-icon-btn delete" aria-label={`Delete ${title}`} onClick={() => onDelete(id)}><FiTrash2 /></button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <div className="stat-card cms-quote-card">
      <div className="cms-card-header">
        <span className="cms-cat-tag">{category}</span>
        <span className="cms-type-tag">{getTypeIcon()}</span>
      </div>
      
      <div className="cms-card-body">
        {type?.toLowerCase() === 'image' && mediaAsset?.url && (
          <div className="cms-card-media-preview" style={{ width: '100%', height: '140px', overflow: 'hidden', borderRadius: '6px', marginBottom: '12px', backgroundColor: 'var(--bg-card-hover)' }}>
            <img src={mediaAsset.url} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
        {type?.toLowerCase() === 'video' && mediaAsset?.url && (
          <div className="cms-card-media-preview" style={{ width: '100%', height: '140px', overflow: 'hidden', borderRadius: '6px', marginBottom: '12px', backgroundColor: '#000' }}>
            <video src={mediaAsset.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted controls />
          </div>
        )}
        <p className="cms-card-title">"{title}"</p>
        <span className="cms-card-author">{author}</span>
      </div>


      <div className="cms-card-footer">
        <div className="cms-footer-meta" style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <StatusBadge status={status} />
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f87171', fontSize: '0.75rem', fontWeight: 600 }}>
              <FiHeart style={{ fill: 'rgba(239, 68, 68, 0.2)' }} /> {likesCount} {likesCount === 1 ? 'like' : 'likes'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#60a5fa', fontSize: '0.75rem', fontWeight: 600 }}>
              <FiEye /> {viewsCount} {viewsCount === 1 ? 'view' : 'views'}
            </span>
          </div>
          <span className="cms-card-date">{formattedDate}</span>
        </div>
        <div className="cms-actions-row">
          <button type="button" className="cms-action-icon-btn view" aria-label={`View ${title}`} onClick={() => onView(id)}><FiEye /></button>
          <button type="button" className="cms-action-icon-btn edit" aria-label={`Edit ${title}`} onClick={() => onEdit(id)}><FiEdit3 /></button>
          <button type="button" className="cms-action-icon-btn delete" aria-label={`Delete ${title}`} onClick={() => onDelete(id)}><FiTrash2 /></button>
        </div>
      </div>
    </div>
  );
};

export default QuoteCard;
