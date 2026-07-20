import { FiEye, FiEdit3, FiTrash2, FiType, FiImage, FiVideo } from 'react-icons/fi';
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

const QuoteCard = ({ id, title, category, status, type, createdAt, author, isTableView, onView, onEdit, onDelete }) => {
  const getTypeIcon = () => {
    switch (type?.toLowerCase()) {
      case 'image': return <FiImage />;
      case 'video': return <FiVideo />;
      default: return <FiType />;
    }
  };

  const formattedDate = formatISTDate(createdAt);

  if (isTableView) {
    return (
      <tr className="cms-table-row">
        <td>
          <span className="cms-type-tag">
            {getTypeIcon()}
            <span>{type}</span>
          </span>
        </td>
        <td className="cms-table-title-cell">
          <div className="cms-title-text">{title}</div>
          <div className="cms-sub-text">{author}</div>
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
        <p className="cms-card-title">"{title}"</p>
        <span className="cms-card-author">{author}</span>
      </div>

      <div className="cms-card-footer">
        <div className="cms-footer-meta">
          <StatusBadge status={status} />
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
