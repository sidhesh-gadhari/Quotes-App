
const PageHeader = ({ title, subtitle, actions }) => {
  return (
    <div className="db-header" style={{ marginBottom: 'var(--space-lg)' }}>
      <div className="db-title">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {actions && (
        <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;