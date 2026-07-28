
const GlassCard = ({ children, className = '', ...props }) => {
  return (
    <div className={`stat-card ${className}`} {...props}>
      {children}
    </div>
  );
};

export default GlassCard;