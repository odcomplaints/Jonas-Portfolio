import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import './ProjectDetail.css';
import { projects as allProjects } from '../../content/project-settings';

const featureLayouts = {
  'Magentic Watchfaces': 'watchfaces',
  'OD Complaints': 'od-complaints',
  'Data Visualisation': 'data-visualisation',
  'Germany Algo Visualization': 'germany-algo',
  'The Opioid Epidemic': 'opioid-epidemic',
  'Private Messenger Server': 'messenger',
  'Projekt 134340': 'pluto',
  'Component Library': 'component-library',
  'Data ViZ': 'data-viz',
  'Pi-Hole AD-Block': 'pi-hole',
  'Raspberry Pi Heim Server': 'home-server',
  'Dentist Website': 'dentist',
  'Pattern Studies': 'pattern-study',
};

const chunkShots = (shots, size) => {
  const groups = [];
  for (let i = 0; i < shots.length; i += size) groups.push(shots.slice(i, i + size));
  return groups;
};

const ImageAccordion = ({ shots }) => {
  const [active, setActive] = useState(0);
  return (
    <div className="image-accordion">
      {shots.map((shot, index) => (
        <button
          key={shot.src}
          type="button"
          className={`accordion-item${index === active ? ' is-active' : ''}`}
          onMouseEnter={() => setActive(index)}
          onFocus={() => setActive(index)}
          onClick={() => setActive(index)}
          aria-label={shot.caption}
        >
          <img src={shot.src} alt={shot.caption} loading="lazy" />
          <span className="accordion-caption">{shot.caption}</span>
        </button>
      ))}
    </div>
  );
};

const splitDetailSections = (details) => {
  if (!details) return [];

  return details
    .split(/\n\s*\n/)
    .map((section) => section.trim())
    .filter(Boolean);
};

const formatPlainText = (value) => value.replace(/\*\*/g, '').replace(/\*/g, '');

const getRelatedProjects = (project, projects) => {
  const projectTags = project.tags || [];

  return projects
    .filter((item) => item.id !== project.id)
    .map((item) => {
      const sharedTags = (item.tags || []).filter((tag) => projectTags.includes(tag)).length;
      return { ...item, sharedTags };
    })
    .sort((a, b) => b.sharedTags - a.sharedTags)
    .slice(0, 3);
};

const ProjectDetail = ({ project, onBack, onSelectProject, relatedItems = allProjects }) => {
  const [debugMode, setDebugMode] = useState(false);
  const [transform, setTransform] = useState({ x: 0, y: -20, scale: 1 });

  if (!project) {
    return <div className="project-detail-error">Error: No project selected</div>;
  }

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        setDebugMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    const body = document.querySelector('.project-body');
    if (body) {
      body.style.transform = `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`;
      body.style.transformOrigin = 'top left';
    }
  }, [transform]);

  const containerRef = useRef(null);
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  // Keep the whole hero inside the first screen so a morph into it is never cut off
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const fit = () => {
      const hero = el.querySelector('.project-hero-media');
      if (!hero) return;
      let top = 0;
      for (let n = hero; n && n !== el; n = n.offsetParent) top += n.offsetTop;
      el.style.setProperty('--hero-fit-h', `${Math.max(240, window.innerHeight - top - 32)}px`);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [project]);

  // Scrolling up past the top returns to the project menu (ignoring leftover wheel inertia)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let lastAway = performance.now();
    const onScroll = () => {
      if (el.scrollTop > 0) lastAway = performance.now();
    };
    const onWheel = (e) => {
      if (e.deltaY < -20 && el.scrollTop <= 0 && performance.now() - lastAway > 400) {
        onBackRef.current?.();
      }
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  const ProjectComponent = project.component;
  const detailSections = splitDetailSections(project.details);
  const relatedProjects = getRelatedProjects(project, relatedItems);
  const hasMedia = Boolean(ProjectComponent || project.image);
  const facts = project.facts || [];
  const features = project.features || [];
  const featureLayout = featureLayouts[project.layoutKey || project.title] || 'default';
  const design = project.design;
  const desktopShots = (project.gallery || []).filter((shot) => shot.device !== 'mobile');
  const mobileShots = (project.gallery || []).filter((shot) => shot.device === 'mobile');
  const tagLine = (project.tags || []).join(' · ');

  const handleRelatedProjectClick = (nextProject) => {
    if (!onSelectProject) return;

    onSelectProject(nextProject);
    requestAnimationFrame(() => {
      const detailContainer = document.querySelector('.project-detail-container');
      detailContainer?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  return (
    <div className="project-detail-container" ref={containerRef}>
      {debugMode && (
        <div className="debug-panel">
          <div className="debug-header">
            <span>DEBUG</span>
            <button onClick={() => setDebugMode(false)}>✕</button>
          </div>
          <div className="debug-controls">
            <div className="debug-input-group">
              <label>X Offset:</label>
              <input
                type="number"
                step="1"
                value={transform.x}
                onChange={(e) => setTransform({ ...transform, x: parseInt(e.target.value) })}
              />
              <span>{transform.x}px</span>
            </div>

            <div className="debug-input-group">
              <label>Y Offset:</label>
              <input
                type="number"
                step="1"
                value={transform.y}
                onChange={(e) => setTransform({ ...transform, y: parseInt(e.target.value) })}
              />
              <span>{transform.y}px</span>
            </div>

            <div className="debug-input-group">
              <label>Scale:</label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                max="2"
                value={transform.scale}
                onChange={(e) => setTransform({ ...transform, scale: parseFloat(e.target.value) })}
              />
              <span>{(transform.scale * 100).toFixed(0)}%</span>
            </div>

            <button className="debug-reset-btn" onClick={() => setTransform({ x: 0, y: -20, scale: 1 })}>
              Reset
            </button>
          </div>
        </div>
      )}

      <div className="project-detail-shell">
        <header className="project-topbar">
          <button className="back-button" aria-label="Zurück" onClick={onBack}>
            ←
          </button>

          {tagLine && (
            <span className="project-topbar-tagline">{tagLine}</span>
          )}
        </header>

        <article className="project-article-header">
          <span className="project-kicker">Projekt</span>
          <h1 className="project-detail-title">{project.title}</h1>
          {project.description && (
            <p className="project-detail-lead">{project.description}</p>
          )}
        </article>

        {hasMedia && (
          <figure className={`project-hero-media${ProjectComponent ? '' : ' is-square'}`}>
            {ProjectComponent ? (
              <div className="interactive-component-wrapper">
                <ProjectComponent />
              </div>
            ) : (
              <img src={project.image} alt={project.title} className="project-image" />
            )}
          </figure>
        )}

        <aside className="project-meta-strip">
          {project.tags && project.tags.length > 0 && !project.hideStack && (
            <div className="meta-strip-item">
              <span className="meta-strip-label">Stack</span>
              <div className="meta-strip-tags">
                {project.tags.map((tag, index) => (
                  <span key={`${tag}-${index}`} className="tag">{tag}</span>
                ))}
              </div>
            </div>
          )}
          {project.link && (
            <div className="meta-strip-item">
              <span className="meta-strip-label">Live</span>
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail-link-button"
              >
                Zur Website <span className="arrow">↗</span>
              </a>
            </div>
          )}
        </aside>

        {facts.length > 0 && (
          <section className="project-facts">
            {facts.map((fact) => (
              <div key={fact.label} className="fact">
                <span className="fact-value">{fact.value}</span>
                <span className="fact-label">{fact.label}</span>
              </div>
            ))}
          </section>
        )}

        {project.video && (
          <section className="project-video">
            <iframe
              src={project.video}
              title={`${project.title} Video`}
              loading="lazy"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </section>
        )}

        {project.localVideo && (
          <section className="project-video">
            <video
              controls
              playsInline
              preload="metadata"
              poster={desktopShots[0]?.src}
              aria-label={`${project.title} Videodemo`}
            >
              <source src={project.localVideo} />
              Dein Browser kann dieses Video nicht abspielen.
            </video>
          </section>
        )}

        {project.localVideos?.length > 0 && (
          <section className="project-videos project-videos--square" aria-label={`${project.title} Videos`}>
            {project.localVideos.map((video) => (
              <article className={`project-video-card${video.text ? ' project-video-card--split' : ''}`} key={video.src}>
                <figure className="project-video project-video--square">
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    poster={video.poster}
                    aria-label={video.title}
                  >
                    <source src={video.src} />
                  </video>
                </figure>
                <div className="project-video-text">
                  <div className="project-video-heading">
                    <h3 className="project-video-title">{video.title}</h3>
                    {video.variant && (
                      <a
                        className="watchface-live-button"
                        href={`?watchface=${video.variant}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live testen
                      </a>
                    )}
                  </div>
                  {video.text?.split('\n\n').map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
                </div>
              </article>
            ))}
          </section>
        )}

        {detailSections.length > 0 && (
          <section className="project-body">
            {detailSections.map((section, index) => (
              <div key={`${index}-${section.slice(0, 20)}`} className="content-block">
                <span className="content-block-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="detail-text">{formatPlainText(section)}</p>
              </div>
            ))}
          </section>
        )}

        {project.story?.length > 0 && (
          <section className="project-story">
            {project.story.map((block, index) => (
              <article className="project-story-block" key={`${index}-${block.title || block.text.slice(0, 20)}`}>
                {block.title && <h2 className="project-story-title">{block.title}</h2>}
                {block.text.split('\n').map((line) => (
                  <p key={line.slice(0, 24)} className="detail-text">{line}</p>
                ))}
                {block.images?.map((src) => (
                  <img key={src} src={src} alt={block.title || project.title} className="project-story-image" loading="lazy" />
                ))}
              </article>
            ))}
          </section>
        )}

        {features.length > 0 && (
          <section className={`project-section feature-section feature-section--${featureLayout}`}>
            <div className="section-head">
              <span className="project-kicker">Einblicke</span>
              <h2>Was die Seite kann</h2>
            </div>
            <div className="feature-showcase">
              {features.map((feature, index) => (
                <article className="feature-item" key={feature.title}>
                  <span className="feature-item-index">{String(index + 1).padStart(2, '0')}</span>
                  <div className="feature-item-copy">
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {design && (
          <section className="project-section">
            <div className="section-head">
              <span className="project-kicker">Brand & Design System</span>
              <h2>Die Markenwelt</h2>
            </div>
            <div className="brand-hero">
              <p className="brand-tagline">{design.tagline}</p>
              <p className="brand-intro">{design.intro}</p>
            </div>

            <h3 className="brand-subhead">Farbpalette</h3>
            <div className="swatch-row">
              {design.colors.map((color) => (
                <div key={color.hex} className="swatch" style={{ '--swatch': color.hex }}>
                  <div className="swatch-chip" />
                  <span className="swatch-name">{color.name}</span>
                  <code>{color.hex}</code>
                  <span className="swatch-role">{color.role}</span>
                </div>
              ))}
            </div>

            <h3 className="brand-subhead">Typografie</h3>
            <div className="type-grid">
              {design.fonts.map((font) => (
                <div key={font.name} className="type-card">
                  <span className="type-sample" style={{ fontFamily: font.family }}>{font.sample}</span>
                  <span className="type-name">{font.name}</span>
                  <span className="type-role">{font.role}</span>
                </div>
              ))}
              <div className="type-card grid-card">
                <span className="type-sample grid-sample">96 px</span>
                <span className="type-name">Rotes Raster</span>
                <span className="type-role">Signatur-Hintergrund der gesamten Seite</span>
              </div>
            </div>

            <h3 className="brand-subhead">Prinzipien</h3>
            <div className="principle-list">
              {design.principles.map((item, index) => (
                <div key={item.title} className="principle">
                  <span className="feature-index">{String(index + 1).padStart(2, '0')}</span>
                  <h4>{item.title}</h4>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {desktopShots.length > 0 && (
          <section className="project-section">
            <div className="section-head">
              <span className="project-kicker">Einblicke</span>
              <h2>Die Seite im Detail</h2>
            </div>
            <div className="accordion-stack">
              {chunkShots(desktopShots, 5).map((group, i) => (
                <ImageAccordion key={i} shots={group} />
              ))}
            </div>
          </section>
        )}

        {mobileShots.length > 0 && (
          <section className="project-section">
            <div className="section-head">
              <span className="project-kicker">Mobile</span>
              <h2>Mobile first</h2>
            </div>
            <div className="phone-row">
              {mobileShots.map((shot) => (
                <figure key={shot.src} className="phone-card">
                  <div className="phone-frame">
                    <img src={shot.src} alt={shot.caption} loading="lazy" />
                  </div>
                  <figcaption>{shot.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {project.link && (
          <section className="project-cta">
            <span className="project-kicker">Live</span>
            <h2>{project.title} ist online</h2>
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="project-detail-link-button project-cta-button"
            >
              Website besuchen <span className="arrow">↗</span>
            </a>
          </section>
        )}

        {relatedProjects.length > 0 && (
          <section className="related-projects">
            <div className="related-header">
              <span className="project-kicker">Weitere Projekte</span>
              <h2>Weitere Arbeiten aus dem Portfolio</h2>
            </div>

            <div className="related-grid">
              {relatedProjects.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  className="related-card"
                  onClick={() => handleRelatedProjectClick(item)}
                >
                  <div className="related-image-wrap">
                    <img src={item.image} alt={item.title} className={`related-image${item.thumbnailFit === 'contain' ? ' is-contained' : ''}`} />
                  </div>
                  <div className="related-copy">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
