
const GlassCard = ({ children, className = '' }) => {
  return (
    <div className={`stat-card ${className}`}>
      {children}
    </div>
  );
};

export default GlassCard;