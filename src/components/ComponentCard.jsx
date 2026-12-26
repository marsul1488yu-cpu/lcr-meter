import Icon from './Icons.jsx';

export default function ComponentCard({ component, onClose, compact = false }) {
  if (!component) return null;
  const imagePositionY = Math.max(0, Math.min(100,
    ((component.y / 100 * (4 / 3) - 0.2083) / 0.9167) * 100,
  ));
  return (
    <article className={`component-card ${compact ? 'component-card-compact' : ''}`}>
      <div className="component-card-heading">
        <span className="component-card-icon"><Icon name="cpu" size={21} /></span>
        <div><p className="card-kicker">КОМПОНЕНТ ПРИБОРА</p><h2>{component.name}</h2></div>
        <button type="button" className="icon-button card-close" onClick={onClose} aria-label="Закрыть карточку"><Icon name="close" /></button>
      </div>
      <div className="component-image-wrap">
        <img src="/lcr-board-front-cutout.png" alt={`Фрагмент фотографии платы: ${component.name}`} style={{ objectPosition: `50% ${imagePositionY}%` }} />
        <span className="component-focus" style={{ left: `${component.x}%` }} aria-hidden="true"><i /></span>
        <span className="image-caption"><span className="live-dot" /> ФОТО ПЛАТЫ · ФРАГМЕНТ</span>
      </div>
      <div className="card-section-title"><span className="square-mark" /> Назначение</div>
      <p className="component-purpose">{component.purpose}</p>
      <div className="card-section-title specs-heading"><span className="square-mark" /> Основные характеристики</div>
      <dl className="spec-list">
        {component.specs.map(([label, value]) => <div className="spec-row" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <div className="card-footnote"><Icon name="info" size={16} /><span>Предварительные подписи. Точные данные добавим по материалам проекта.</span></div>
    </article>
  );
}
