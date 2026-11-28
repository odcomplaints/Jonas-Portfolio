import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import './ProjectDetail.css';
import { projects as allProjects } from '../../content/projects';

// **fett** und [Text](URL) im Fließtext; alles andere bleibt reiner Text
const renderInline = (text) => {
  const parts = [];
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    if (match[1]) parts.push(<strong key={match.index}>{match[1]}</strong>);
    else parts.push(<a key={match.index} href={match[3]} target="_blank" rel="noopener noreferrer">{match[2]}</a>);
    last = pattern.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
};

const Paragraphs = ({ text, className }) =>
  text.split(/\n\s*\n/).map((p, i) => (
    <p key={i} className={className}>{renderInline(p.replace(/\n/g, ' '))}</p>
  ));

const toEmbedUrl = (src) => {
  const yt = src.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/))([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return src;
};

const MediaBlock = ({ block, title, onOpen }) => {
  if (block.type === 'embed') {
    return (
      <figure className="pd-media pd-media--embed">
        <iframe src={toEmbedUrl(block.src)} title={block.caption || `${title} Video`} loading="lazy"
          allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        {block.caption && <figcaption>{block.caption}</figcaption>}
      </figure>
    );
  }
  if (block.type === 'video') {
    return (
      <figure className="pd-media">
        <video src={block.src} controls playsInline preload="metadata" />
        {block.caption && <figcaption>{block.caption}</figcaption>}
      </figure>
    );
  }
  return (
    <figure className="pd-media">
      <button type="button" className="pd-media-zoom" onClick={onOpen} aria-label="Bild vergrößern">
        <img src={block.src} alt={block.caption || title} loading="lazy" />
      </button>
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  );
};

const Lightbox = ({ images, index, onClose, onStep }) => {
  const touchX = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onStep]);

  const image = images[index];
  return (
    <div
      className="pd-lightbox"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1);
      }}
    >
      <img src={image.src} alt={image.caption || ''} onClick={(e) => e.stopPropagation()} />
      {images.length > 1 && (
        <>
          <button type="button" className="pd-lightbox-nav is-prev" aria-label="Vorheriges Bild"
            onClick={(e) => { e.stopPropagation(); onStep(-1); }}>←</button>
          <button type="button" className="pd-lightbox-nav is-next" aria-label="Nächstes Bild"
            onClick={(e) => { e.stopPropagation(); onStep(1); }}>→</button>
          <span className="pd-lightbox-count">{index + 1} / {images.length}</span>
        </>
      )}
      <button type="button" className="pd-lightbox-close" aria-label="Schließen" onClick={onClose}>✕</button>
    </div>
  );
};

const getRelatedProjects = (project, projects) => {
  const own = project.tags || [];
  return projects
    .filter((item) => item.id !== project.id)
    .map((item, i) => ({ item, i, shared: (item.tags || []).filter((tag) => own.includes(tag)).length }))
    .sort((a, b) => b.shared - a.shared || a.i - b.i)
    .slice(0, 3)
    .map(({ item }) => item);
};

const MetaItem = ({ label, value }) => {
  const text = Array.isArray(value) ? value.join(', ') : value;
  if (!text) return null;
  return (
    <div className="pd-meta-item">
      <span className="pd-label">{label}</span>
      <span className="pd-meta-value">{text}</span>
    </div>
  );
};

const ProjectDetail = ({ project, onBack, onSelectProject, relatedItems = allProjects }) => {
  const containerRef = useRef(null);
  const onBackRef = useRef(onBack);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => { onBackRef.current = onBack; });

  // Keep the hero inside the first screen so the thumbnail morph lands fully visible
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const fit = () => {
      const hero = el.querySelector('.project-hero-media');
      if (!hero) return;
      let top = 0;
      for (let n = hero; n && n !== el; n = n.offsetParent) top += n.offsetTop;
      el.style.setProperty('--hero-fit-h', `${Math.max(220, window.innerHeight - top - 24)}px`);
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
    const onScroll = () => { if (el.scrollTop > 0) lastAway = performance.now(); };
    const onWheel = (e) => {
      if (e.deltaY < -20 && el.scrollTop <= 0 && performance.now() - lastAway > 400) onBackRef.current?.();
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  const sections = project?.sections || [];
  const gallery = (project?.gallery || []).filter((shot) => shot.type !== 'video');
  // Every image on the page can be opened in the lightbox, in page order
  const zoomable = [
    ...sections.flatMap((s) => s.blocks.filter((b) => b.type === 'image')),
    ...gallery
  ];
  const openImage = (src) => setLightbox({ project: project?.id, images: zoomable, index: zoomable.findIndex((img) => img.src === src) });
  const stepLightbox = (dir) => {
    setLightbox((lb) => lb && { ...lb, index: (lb.index + dir + lb.images.length) % lb.images.length });
  };
  const closeLightbox = () => setLightbox(null);

  if (!project) return null;

  const related = getRelatedProjects(project, relatedItems);
  const hasMeta = project.course || project.semester || project.team?.length || project.supervisors?.length;
  const hasCredits = project.team?.length || project.supervisors?.length || project.tags?.length;
  const heroSrc = project.hero || project.image;
  const activeImage = lightbox?.project === project.id ? lightbox.images[lightbox.index] : null;

  const handleRelated = (next) => {
    onSelectProject?.(next);
    requestAnimationFrame(() => containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  return (
    <div className="project-detail-container" ref={containerRef}>
      <div className="project-detail-shell">
        <header className="project-topbar">
          <button className="pd-back" aria-label="Zurück" onClick={onBack}>←</button>
        </header>

        {hasMeta ? (
          <div className="pd-meta">
            <MetaItem label="Kurs" value={project.course} />
            <MetaItem label="Semester" value={project.semester} />
            <MetaItem label="Team" value={project.team} />
            <MetaItem label="Betreuung" value={project.supervisors} />
          </div>
        ) : null}

        <h1 className="project-detail-title">{project.title}</h1>

        {heroSrc && (
          <figure className={`project-hero-media${project.thumbnailFit === 'contain' && heroSrc === project.image ? ' is-contain' : ''}`}>
            <img src={heroSrc} alt={project.title} />
          </figure>
        )}

        {project.description && (
          <div className="project-detail-lead">
            <Paragraphs text={project.description} />
          </div>
        )}

        {sections.length > 0 && (
          <div className="pd-sections">
            {sections.map((section, si) => (
              <section className="pd-section" key={`${si}-${section.heading}`}>
                {section.heading && <h2 className="pd-section-title">{section.heading}</h2>}
                {section.blocks.map((block, bi) =>
                  block.type === 'text' ? (
                    <Paragraphs key={bi} text={block.text} className="pd-text" />
                  ) : (
                    <MediaBlock key={bi} block={block} title={project.title} onOpen={() => openImage(block.src)} />
                  )
                )}
              </section>
            ))}
          </div>
        )}

        {hasCredits ? (
          <section className="pd-credits">
            <MetaItem label="Team" value={project.team} />
            <MetaItem label="Betreuung" value={project.supervisors} />
            {project.tags?.length > 0 && (
              <div className="pd-meta-item">
                <span className="pd-label">Tags</span>
                <div className="pd-tags">
                  {project.tags.map((tag) => <span key={tag} className="pd-tag">{tag}</span>)}
                </div>
              </div>
            )}
          </section>
        ) : null}

        {gallery.length > 0 && (
          <section className="pd-gallery" aria-label="Galerie">
            {gallery.map((shot) => (
              <button type="button" key={shot.src} className="pd-gallery-item" onClick={() => openImage(shot.src)}>
                <img src={shot.src} alt="" loading="lazy" />
              </button>
            ))}
          </section>
        )}

        {project.link && (
          <section className="pd-cta">
            <a href={project.link} target="_blank" rel="noopener noreferrer" className="pd-button">
              Projekt ansehen <span aria-hidden="true">↗</span>
            </a>
          </section>
        )}

        {related.length > 0 && (
          <section className="pd-related">
            <h2 className="pd-related-title">Weitere Projekte</h2>
            <div className="pd-related-grid">
              {related.map((item) => (
                <button key={item.id} type="button" className="pd-related-card" onClick={() => handleRelated(item)}>
                  <span className="pd-related-image">
                    <img src={item.image} alt="" className={item.thumbnailFit === 'contain' ? 'is-contain' : ''} loading="lazy" />
                  </span>
                  <span className="pd-related-name">{item.title}</span>
                  {item.tags?.length > 0 && <span className="pd-related-tags">{item.tags.slice(0, 3).join(' · ')}</span>}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {activeImage && (
        <Lightbox images={lightbox.images} index={lightbox.index} onClose={closeLightbox} onStep={stepLightbox} />
      )}
    </div>
  );
};

export default ProjectDetail;
