import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ onAddQuote }) => {
  return (
    <div className="stat-card cms-empty-card">
      <div className="cms-empty-icon-wrapper">
        <FiInbox />
      </div>
      <h2>No Quotes Found</h2>
      <p>Create your first quote to get started.</p>
      <button type="button" className="db-primary-btn" style={{ marginTop: 'var(--space-md)' }} onClick={onAddQuote}>
        + Add Quote
      </button>
    </div>
  );
};

export default EmptyState;
