
import './Card.css';

function Card({ children, className = '', title, subtitle }) {
  return (
    <section className={`ui-card ${className}`}>
      {(title || subtitle) && (
        <div className="ui-card-header">
          {title && <h3>{title}</h3>}
          {subtitle && <p>{subtitle}</p>}
        </div>
      )}

      <div className="ui-card-content">
        {children}
      </div>
    </section>
  );
}

export default Card;
