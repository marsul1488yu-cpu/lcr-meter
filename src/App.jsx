import { useState } from 'react';
import Icon from './components/Icons.jsx';
import PhotoViewer from './components/PhotoViewer.jsx';
import ComponentCard from './components/ComponentCard.jsx';
import { components, photoFrames, sectionContent, sections } from './data.js';

function SectionPlaceholder({ content, onBack }) {
  if (content.onlyImage) return <section className="placeholder-page results-photo-only"><img src={content.image} alt="Экспериментальные результаты измерений" /></section>;
  return (
    <section className="placeholder-page">
      <div className="placeholder-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-core"><Icon name={content.icon} size={38}/></div><span className="art-node node-a"/><span className="art-node node-b"/><span className="art-node node-c"/></div>
      <div className="placeholder-copy">
        <div className="eyebrow"><span className="eyebrow-line" />{content.eyebrow}</div>
        <h1>{content.title}</h1>
        <p className="placeholder-description">{content.description}</p>
        {content.note && <div className="placeholder-note"><span className="square-mark"/><span>{content.note}</span></div>}
        {content.sources && <ol className="source-list">{content.sources.map((source) => <li key={source}>{source}</li>)}</ol>}
        {content.image && <img className="section-image" src={content.image} alt={content.note || content.title} />}
        {!content.onlyImage && <button type="button" className="primary-button" onClick={onBack}>К интерактивному просмотру <Icon name="arrow" size={18}/></button>}
      </div>
      <div className="placeholder-footer"><span className="live-dot"/> РАЗДЕЛ ПОДГОТОВЛЕН ДЛЯ МАТЕРИАЛОВ ПРОЕКТА</div>
    </section>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState('viewer');
  const [selectedId, setSelectedId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const selectedComponent = components.find((component) => component.id === selectedId) ?? null;
  const desktopComponent = selectedId === 'closed' ? null : selectedComponent ?? components[0];
  const active = sections.find((section) => section.id === activeSection) ?? sections[0];

  const goTo = (id) => {
    setActiveSection(id);
    setMenuOpen(false);
    setSelectedId(null);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => goTo('viewer')} aria-label="На главную">
          <span className="brand-mark"><Icon name="cpu" size={28}/></span>
          <span className="brand-copy"><strong>LC-метр</strong><small>Измеритель индуктивности и ёмкости</small></span>
        </button>
        <nav className="top-navigation" aria-label="Основные разделы">
          <button type="button" className={`top-nav-item ${activeSection === 'viewer' ? 'active' : ''}`} onClick={() => goTo('viewer')}><Icon name="home"/><span>Главная</span></button>
          {sections.slice(5).map((section) => <button type="button" key={section.id} className={`top-nav-item ${activeSection === section.id ? 'active' : ''}`} onClick={() => goTo(section.id)}><Icon name={section.icon}/><span>{section.label}</span></button>)}
        </nav>
        <button type="button" className={`mobile-menu-button ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen((value) => !value)} aria-label={menuOpen ? 'Закрыть навигацию' : 'Открыть навигацию'} aria-expanded={menuOpen}><Icon name={menuOpen ? 'close' : 'more'}/></button>
      </header>

      {menuOpen && <><button type="button" className="menu-backdrop" onClick={() => setMenuOpen(false)} aria-label="Закрыть меню"/><nav className="mobile-drawer" aria-label="Все разделы"><p className="drawer-label">РАЗДЕЛЫ ПРОЕКТА</p>{sections.map((section, index) => <button type="button" key={section.id} className={`drawer-item ${activeSection === section.id ? 'active' : ''}`} onClick={() => goTo(section.id)}><span className="drawer-number">{String(index + 1).padStart(2, '0')}</span><Icon name={section.icon} size={19}/><span>{section.label}</span></button>)}</nav></>}

      <main className={`main-layout ${activeSection === 'viewer' ? '' : 'without-details'}`}>
        <aside className="sidebar">
          <div className="sidebar-heading">ИССЛЕДОВАНИЕ <span>01 — 09</span></div>
          <nav className="side-navigation" aria-label="Разделы проекта">
            {sections.slice(0, 5).map((section, index) => <button type="button" key={section.id} className={`side-nav-item ${activeSection === section.id ? 'active' : ''}`} onClick={() => goTo(section.id)}><Icon name={section.icon} size={21}/><span>{section.label}</span><small>{String(index + 1).padStart(2, '0')}</small></button>)}
          </nav>
          <div className="sidebar-bottom"><span className="tiny-orbit"/><div><b>Научный проект</b><span>Цифровой измерительный прибор</span></div></div>
        </aside>

        {activeSection === 'viewer' ? (
          <section className="workspace" aria-label="Интерактивный просмотр">
            <div className="workspace-heading"><div><div className="eyebrow"><span className="eyebrow-line"/>01 / ПРИБОР</div><h1>{active.label}</h1></div><span className="photo-status"><span className="live-dot"/> ФОТОГРАФИЧЕСКИЙ РЕЖИМ</span></div>
            <PhotoViewer frames={photoFrames} components={components} selectedId={selectedId} onSelect={setSelectedId}/>
            <div className="workspace-caption"><span><b>01</b> / ПЛАТА ПРИБОРА</span><span>Нажмите на метку, чтобы изучить компонент</span></div>
          </section>
        ) : (
          <section className="workspace section-workspace">{activeSection !== 'results' && <div className="workspace-heading"><div><div className="eyebrow"><span className="eyebrow-line"/>{active.short.toUpperCase()}</div><h1>{active.label}</h1></div></div>}<SectionPlaceholder content={sectionContent[activeSection]} onBack={() => goTo('viewer')}/></section>
        )}

        <aside className="details-sidebar" aria-label="Карточка выбранного компонента">
          <ComponentCard component={desktopComponent} imageSrc={photoFrames[0].src} onClose={() => setSelectedId('closed')}/>
        </aside>
      </main>

      <footer className="footer-bar"><div className="footer-project"><Icon name="info" size={18}/><span>Учебный проект</span></div><span className="footer-separator"/><span>Измерение индуктивности и ёмкости</span><span className="footer-separator"/><span className="footer-method">Метод: LUT</span><span className="footer-credit">ИНТЕРАКТИВНАЯ ПРЕЗЕНТАЦИЯ <span className="live-dot"/></span></footer>

      {selectedComponent && <div className="mobile-card-layer" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}><div className="mobile-card-sheet" role="dialog" aria-modal="true" aria-label={selectedComponent.name}><span className="sheet-grabber"/><ComponentCard component={selectedComponent} imageSrc={photoFrames[0].src} onClose={() => setSelectedId(null)} compact/></div></div>}
    </div>
  );
}
