
const StatusBadge = ({ status }) => {
  const getStatusClass = () => {
    switch (status?.toLowerCase()) {
      case 'published':
        return 'badge-published';
      case 'draft':
        return 'badge-draft';
      case 'private':
        return 'badge-private';
      default:
        return 'badge-neutral';
    }
  };

  return (
    <span className={`status-badge-cms ${getStatusClass()}`}>
      {status}
    </span>
  );
};

export default StatusBadge;