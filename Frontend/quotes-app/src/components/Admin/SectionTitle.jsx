
const SectionTitle = ({ icon, title, description }) => {
  return (
    <div style={{ marginBottom: 'var(--space-md)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: '4px' }}>
        <div style={{ color: 'var(--accent-blue)', display: 'flex', fontSize: '16px' }}>
          {icon}
        </div>
        <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)' }}>
          {title}
        </h3>
      </div>
      {description && (
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', paddingLeft: '24px' }}>
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionTitle;