import { useState, useEffect, useMemo, useRef } from 'react';
import { flushSync } from 'react-dom';
import Hyperspeed, { hyperspeedPresets } from './components/Hyperspeed/Hyperspeed';
import Typewriter from './components/Typewriter/Typewriter';
import TechText from './components/TechText/TechText';
import FlowingMenu from './components/FlowingMenu/FlowingMenu';
import MagicBento from './components/MagicBento/MagicBento';
import PhotoVideo from './components/PhotoVideo/PhotoVideo';
import Impressum from './components/Legal/Impressum';
import Datenschutz from './components/Legal/Datenschutz';
import InfiniteMenu from './components/InfinitMenu/src/InfiniteMenu';
import ProjectGrid from './components/ProjectGrid/ProjectGrid';
import ProjectDetail from './components/ProjectDetail/ProjectDetail';
import StaggeredMenu from './components/StaggeredMenu/StaggeredMenu';
import Footer from './components/Footer/Footer';
import Contact from './components/Contact/Contact';


import profileImg from './components/photography/profilbild.webp';
import photoVideoImg from './components/photography/IMG_9226.webp';
import photoVideoImg2 from './components/photography/IMG_0789.webp';
import photoVideoImg3 from './components/photography/IMG_1887.webp';
import photoVideoImg4 from './components/photography/IMG_6562.webp';

import './assets/fonts/fonts.css';
import './App.css'

const techTextPresets = [
  { labels: false },
  {
    reveal: 'area', reach: 240, softness: 0.85, lineStyle: 'solid',
    strokeWidth: 1, specks: 0, labels: false, intro: 'type', introDuration: 1.4
  },
  {
    fontFamily: '"Geist Mono", monospace', fontWeight: 500, letterSpacing: -0.02,
    dashLength: 2, dashGap: 2, strokeWidth: 1,
    specks: 32, labels: false, intro: 'assemble', introDuration: 2.2
  },
  {
    fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 400,
    letterSpacing: -0.03, lineStyle: 'solid', strokeWidth: 1.25, specks: 6,
    bounce: 0.75, labels: true, intro: 'metrics', introDuration: 2.8, guides: true
  }
];

const greetingCycleDuration = 6000;

const greetings = [
  "Hallo",      // German
  "你好",        // Chinese
  "Hello",      // English
  "Ciao",       // Italian
  "こんにちは",  // Japanese
  "안녕하세요"   // Korean
];

const introductions = [
  "Ich bin Jonas",      // German
  "我是 Jonas",          // Chinese
  "I am Jonas",         // English
  "Sono Jonas",         // Italian
  "私は Jonas です",      // Japanese
  "저는 Jonas 입니다"     // Korean
];

import { projects } from './content/projects';

const marqueeThumbs = projects.slice(0, 4).map((p) => p.image).filter(Boolean);

// SVG Data URI für den gestrichelten Kreis (gestrichelt, weiß, transparent)
const emptyImage = `data:image/svg+xml;base64,${btoa(`
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <circle cx="256" cy="256" r="200" fill="none" stroke="#000" stroke-width="5" stroke-dasharray="22,16" />
</svg>
`)}`;

const comingSoonItem = {
  image: emptyImage,
  placeholder: true,
  link: '',
  title: 'Demnächst',
  description: 'Weitere Projekte sind auf dem Weg!'
};

const designItemsRaw = projects;

const designItems = [...designItemsRaw, ...Array(Math.max(0, 42 - designItemsRaw.length)).fill(comingSoonItem)];

function App() {
  const [showDesigns, setShowDesigns] = useState(false);
  const [greetingCycle, setGreetingCycle] = useState(0);
  const currentGreetingIndex = greetingCycle % greetings.length;
  const currentPreset = techTextPresets[greetingCycle % techTextPresets.length];
  const greetingSweepGroup = useMemo(
    () => ({
      cycle: greetingCycle,
      startedAt: null,
      ready: [false, false],
      pointer: null,
      duration: greetingCycleDuration,
      completed: false,
      onComplete: () => setGreetingCycle((prev) => prev + 1)
    }),
    [greetingCycle]
  );
  const [isWarping, setIsWarping] = useState(false);
  // Touch: Warp erst nach Long-Press (350 ms ohne Wischen), damit normales Scrollen nicht warpt
  const warpPress = useRef({ timer: null, x: 0, y: 0, touchAt: 0 });
  const isRecentTouch = () => performance.now() - warpPress.current.touchAt < 800;
  const startWarpPress = (event) => {
    const t = event.touches[0];
    const press = warpPress.current;
    clearTimeout(press.timer);
    Object.assign(press, { x: t.clientX, y: t.clientY, touchAt: performance.now() });
    press.timer = setTimeout(() => setIsWarping(true), 350);
  };
  const moveWarpPress = (event) => {
    const t = event.touches[0];
    const press = warpPress.current;
    press.touchAt = performance.now();
    if (Math.hypot(t.clientX - press.x, t.clientY - press.y) > 10) clearTimeout(press.timer);
  };
  const endWarpPress = () => {
    const press = warpPress.current;
    clearTimeout(press.timer);
    press.touchAt = performance.now();
    setIsWarping(false);
  };
  const [showAbout, setShowAbout] = useState(false);
  const [showPhotoVideo, setShowPhotoVideo] = useState(false);
  const [showImpressum, setShowImpressum] = useState(false);
  const [showDatenschutz, setShowDatenschutz] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [viewMode, setViewMode] = useState('spin');
  const [menuLeaving, setMenuLeaving] = useState(false);
  const menuCtl = useRef(null);
  const morphBusy = useRef(false);
  const morphItem = useRef(null);
  const morphLayer = useRef(null);

  const endMorph = () => {
    morphLayer.current?.cancel?.();
    morphLayer.current?.el.remove();
    morphLayer.current = null;
    document.documentElement.removeAttribute('data-morph');
    morphBusy.current = false;
  };

  // One shared thumbnail layer flies between the menu disc and the detail hero
  const flyThumbnail = (item, discRect, heroRect, toHero, onDone) => {
    const root = document.documentElement;
    const natural = new Image();
    natural.src = item.image;
    const iw = natural.naturalWidth || 1;
    const ih = natural.naturalHeight || 1;
    // The disc stretches the image over a square; the hero shows it uncropped (contain)
    const stretchSize = (r) => `${r.width}px ${r.height}px`;
    const coverSize = (r, scale = 1) => {
      const k = Math.min(r.width / iw, r.height / ih) * scale;
      return `${iw * k}px ${ih * k}px`;
    };
    const frame = (r, size, radius) => ({
      left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
      backgroundSize: size, borderRadius: radius
    });
    const disc = (r) => frame(r, item.thumbnailFit === 'contain' ? coverSize(r, 0.68) : stretchSize(r), '50%');
    const hero = (r) => frame(r, coverSize(r), '0px');

    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'fixed', zIndex: 10050, pointerEvents: 'none', overflow: 'hidden',
      backgroundImage: `url(${item.image})`, backgroundRepeat: 'no-repeat',
      backgroundColor: item.thumbnailFit === 'contain' ? '#fff' : 'transparent',
      backgroundPosition: 'center', willChange: 'left, top, width, height'
    });
    const first = toHero ? disc(discRect) : hero(heroRect);
    const last = toHero ? hero(heroRect) : disc(discRect);
    Object.assign(el.style, first);
    document.body.appendChild(el);
    morphLayer.current = { el };
    root.setAttribute('data-morph', toHero ? 'open' : 'close');

    const anim = el.animate([first, last], {
      duration: 800, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards'
    });
    morphLayer.current.cancel = () => anim.cancel();
    anim.onfinish = onDone;
    // the rest of the page fades in while the image is still landing
    if (toHero) setTimeout(() => {
      if (morphLayer.current?.el === el) root.setAttribute('data-morph', 'open-late');
    }, 450);
  };

  // Text FLIP: detail title/lead travel from the menu text position into place
  const flyText = (fromRects) => {
    [['.project-detail-title', fromRects.title], ['.project-detail-lead', fromRects.lead]].forEach(([sel, from]) => {
      const node = document.querySelector(sel);
      if (!node || !from) return;
      const to = node.getBoundingClientRect();
      if (!to.height) return;
      const s = Math.min(1, from.height / to.height) || 1;
      node.animate(
        [
          { transformOrigin: 'top left', opacity: 0, transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${s})` },
          { transformOrigin: 'top left', opacity: 1, transform: 'translate(0,0) scale(1)' }
        ],
        { duration: 800, easing: 'cubic-bezier(.65,0,.25,1)' }
      );
    });
  };

  const openProject = (item, discRect) => {
    if (morphBusy.current || item.placeholder) return;
    morphBusy.current = true;
    morphItem.current = item;
    const rectOf = (sel) => document.querySelector(sel)?.getBoundingClientRect();
    const textFrom = { title: rectOf('.infinite-menu-container .project-title'), lead: rectOf('.infinite-menu-container .project-description') };
    setMenuLeaving(true);
    if (item.image) document.documentElement.setAttribute('data-morph', 'open');
    flushSync(() => setSelectedProject(item));
    const hero = document.querySelector('.project-hero-media');
    if (!item.image || !hero) {
      document.documentElement.setAttribute('data-morph', 'plain');
      setTimeout(() => { endMorph(); }, 500);
      return;
    }
    flyText(textFrom);
    flyThumbnail(item, discRect, hero.getBoundingClientRect(), true, endMorph);
  };

  const closeProject = () => {
    if (morphBusy.current || !selectedProject) return;
    morphBusy.current = true;
    const root = document.documentElement;
    const hero = document.querySelector('.project-hero-media');
    const box = hero?.getBoundingClientRect();
    const visible = box && box.bottom > 0 && box.top < window.innerHeight;
    const finish = () => {
      flushSync(() => setSelectedProject(null));
      menuCtl.current?.setDiscHidden(false);
      endMorph();
    };
    setMenuLeaving(false);
    if (!visible || !selectedProject.image || !menuCtl.current || morphItem.current !== selectedProject) {
      root.setAttribute('data-morph', 'fade');
      setTimeout(finish, 450);
      return;
    }
    menuCtl.current.setDiscHidden(true);
    flyThumbnail(selectedProject, menuCtl.current.getDiscRect(), box, false, finish);
  };
  
  const [hyperspeedOptions] = useState(hyperspeedPresets.one);
  const scrollContainerRef = useRef(null);

  const aboutFitRef = useRef(null);

  // Keep the desktop composition fitted; smaller viewports scroll instead.
  useEffect(() => {
    const el = aboutFitRef.current;
    if (!showAbout || !el) return;
    const fit = () => {
      if (window.matchMedia('(max-width: 1024px), (max-height: 700px)').matches) {
        el.style.transform = '';
        return;
      }
      const scale = Math.min(1, (window.innerHeight - 40) / el.offsetHeight, window.innerWidth / el.offsetWidth);
      el.style.transform = `scale(${scale})`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [showAbout]);

  // Light mode is permanent; visitors have no choice
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);
  
  const scrollToSection = (sectionId, behavior = 'smooth') => {
    const container = scrollContainerRef.current;
    const section = document.getElementById(sectionId);
    if (!container || !section) return;

    const top = section.getBoundingClientRect().top
      - container.getBoundingClientRect().top
      + container.scrollTop;
    container.scrollTo({ top, behavior });
  };

  const socialItems = [
    { label: 'LinkedIn', link: '#' },
    { label: 'GitHub', link: '#' },
    { label: 'Instagram', link: '#' }
  ];

  const closeOverlays = () => {
    setShowDesigns(false);
    setShowPhotoVideo(false);
    setShowAbout(false);
    setShowImpressum(false);
    setShowDatenschutz(false);
    setSelectedProject(null);
    setMenuLeaving(false);
    endMorph();
  };

  const menuItems = [
    {
      label: 'Startseite',
      description: 'Zurück zum Anfang',
      onClick: () => {
        closeOverlays();
        scrollToSection('home');
      }
    },
    {
      label: 'Design & Code',
      description: 'Ausgewählte digitale Projekte',
      onClick: () => {
        closeOverlays();
        scrollToSection('overview', 'instant');
        setShowDesigns(true);
      }
    },
    {
      label: 'Foto & Video',
      description: 'Visuelle Geschichten und Produktionen',
      onClick: () => {
        closeOverlays();
        scrollToSection('overview', 'instant');
        setShowPhotoVideo(true);
      }
    },
    {
      label: 'Über mich',
      description: 'Einblicke in meinen Hintergrund',
      onClick: () => {
        closeOverlays();
        scrollToSection('overview', 'instant');
        setShowAbout(true);
      }
    }
  ];

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timeout = setTimeout(() => {
      setGreetingCycle((prev) => prev + 1);
    }, greetingCycleDuration * (reducedMotion ? 1 : 3));
    return () => clearTimeout(timeout);
  }, [greetingCycle]);

  return (
    <>
      <StaggeredMenu
        isFixed
        position="right"
        items={menuItems}
        socialItems={socialItems}
        logoUrl=""
        colors={['#B497CF', '#5227FF']}
        accentColor="#8400ff"
        menuButtonColor="#000000"
        openMenuButtonColor="#000000"
      />
      <main ref={scrollContainerRef} className="scroll-container">

        <section 
          className={`section ${isWarping ? 'is-warping' : ''}`}
          id="home"
          onMouseDown={() => { if (!isRecentTouch()) setIsWarping(true); }}
          onMouseUp={() => { if (!isRecentTouch()) setIsWarping(false); }}
          onMouseLeave={() => { if (!isRecentTouch()) setIsWarping(false); }}
          onTouchStart={startWarpPress}
          onTouchMove={moveWarpPress}
          onTouchEnd={endWarpPress}
          onTouchCancel={endWarpPress}
          onContextMenu={(event) => { if (warpPress.current.touchAt) event.preventDefault(); }}
        >
          <div className="section-background">
            <Hyperspeed effectOptions={hyperspeedOptions} warp={isWarping} />
          </div>

          {/* Warp Text Overlay */}
          <div className="warp-text-overlay"
             style={{ 
              position: 'absolute', 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)', 
              opacity: isWarping ? 1 : 0, 
              transition: 'opacity 0.3s ease',
              pointerEvents: 'none',
              zIndex: 10,
              textAlign: 'center',
              width: '100%'
            }}
          >
            {isWarping && (
              <h2>
                 <Typewriter text="Let's build something amazing together" delay={30} />
              </h2>
            )}
          </div>
          
          <div className="content-box" style={{ opacity: isWarping ? 0 : 1, transition: 'opacity 0.3s ease' }}>
            <div className="text-container">
              <h1 className="title-hallo" onMouseDown={(event) => event.stopPropagation()}>
                <TechText key={`greeting-${greetingCycle}`} {...currentPreset} text={greetings[currentGreetingIndex]} align="left" fontSize={100} sweepGroup={greetingSweepGroup} sweepIndex={0} />
              </h1>
              <h2 className="title-sub" onMouseDown={(event) => event.stopPropagation()}>
                <TechText key={`introduction-${greetingCycle}`} {...currentPreset} text={introductions[currentGreetingIndex]} align="left" fontSize={70} sweepGroup={greetingSweepGroup} sweepIndex={1} />
              </h2>
              <p className="description-text">
                <Typewriter 
                  text="ein Interaction-Design Student mit einer Leidenschaft für intuitive und fesselnde digitale Erlebnisse." 
                  delay={30} 
                  startDelay={3000}
                />
              </p>
            </div>
            
            <div className="warp-trigger">
              <div className="mouse-icon"></div>
              <span>HALTEN FÜR WARP</span>
            </div>
          </div>

          <footer className="home-footer" style={{ opacity: isWarping ? 0 : 1, transition: 'opacity 0.3s ease' }}>
            <div className="footer-left">
              <span onClick={() => setShowImpressum(true)} style={{ cursor: 'pointer' }}>Impressum</span>
              <span onClick={() => setShowDatenschutz(true)} style={{ cursor: 'pointer' }}>Datenschutzerklärung</span>
            </div>
            <div className="footer-center">
              <div className="scroll-indicator">↓</div>
            </div>
            <div className="footer-right">
              <a href="#">LinkedIn</a>
              <a href="#">GitHub</a>
              <a href="#">Instagram</a>
            </div>
          </footer>
        </section>
        <section className="section" id="overview">
          <div className="overview-menu">
            <FlowingMenu
              textColor="#000000"
              bgColor="#ffffff"
              marqueeBgColor="#ffffff"
              marqueeTextColor="#000000"
              borderColor="#000000"
              items={[
                { 
                  link: '#design-code', 
                  text: 'Design & Code', 
                  image: marqueeThumbs[0],
                  images: marqueeThumbs,
                  onClick: () => {
                    // Haupt-Layout sofort auf #overview positionieren (unsichtbar im Hintergrund)
                    scrollToSection('overview', 'instant');
                    setShowDesigns(true);
                  }
                },
                { 
                  link: '#foto-video', 
                  text: 'Foto & Video', 
                  image: photoVideoImg, 
                  images: [photoVideoImg, photoVideoImg2, photoVideoImg3, photoVideoImg4],
                  onClick: () => {
                    scrollToSection('overview', 'instant');
                    setShowPhotoVideo(true);
                  }
                },
                { 
                  link: '#about', 
                  text: 'Über Mich', 
                  image: profileImg, 
                  images: [profileImg, profileImg, profileImg, profileImg],
                  onClick: () => {
                    scrollToSection('overview', 'instant');
                    setShowAbout(true);
                  }
                }
              ]}
            />
          </div>
        </section>
        <section className="section" id="contact-page" style={{ position: 'relative' }}>
          <Contact />
          <Footer onImpressum={() => setShowImpressum(true)} onDatenschutz={() => setShowDatenschutz(true)} />
        </section>
      </main>
      
      {showImpressum && <Impressum onClose={() => setShowImpressum(false)} />}
      {showDatenschutz && <Datenschutz onClose={() => setShowDatenschutz(false)} />}

      {/* ── OVERLAYS (immer über dem Haupt-Layout, kein Unmount des Haupt-Layouts) ── */}

      {/* ProjectDetail – liegt über dem Design-Overlay */}
      {showDesigns && selectedProject && (
        <ProjectDetail
          project={selectedProject}
          onBack={closeProject}
          onSelectProject={setSelectedProject}
        />
      )}

      {/* Design & Code (bleibt unter dem Projekt gemountet, damit die Auswahl beim Zurückscrollen erhalten bleibt) */}
      {showDesigns && (
        <div className="full-viewport-height" style={{ position: 'fixed', top: 0, left: 0, width: '100%', background: 'var(--primary-bg)', zIndex: 9999 }}>
          <button
            onClick={() => {
              setShowDesigns(false);
              setSelectedProject(null);
              setMenuLeaving(false);
            }}
            className="back-button-floating" aria-label="Zurück"
            style={{ position: 'absolute', opacity: menuLeaving ? 0 : 1, transition: 'opacity 0.4s ease' }}
          >
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span>
          </button>
          <div className="view-toggle" role="group" aria-label="Ansicht" style={{ opacity: menuLeaving ? 0 : 1, pointerEvents: menuLeaving ? 'none' : 'auto' }}>
            {['spin', 'grid'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={viewMode === mode ? 'active' : ''}
                onClick={() => {
                  if (mode === 'grid') menuCtl.current = null;
                  setViewMode(mode);
                }}
              >
                {mode}
              </button>
            ))}
          </div>
          {viewMode === 'spin' ? (
            <div className="full-viewport-height" style={{ width: '100%' }}>
              <InfiniteMenu
                items={designItems}
                leaving={menuLeaving}
                controlRef={menuCtl}
                onOpen={openProject}
              />
            </div>
          ) : (
            <ProjectGrid items={designItemsRaw} leaving={menuLeaving} onOpen={openProject} />
          )}
        </div>
      )}

      {/* Foto & Video */}
      {showPhotoVideo && (
        <div className="full-viewport-height" style={{ position: 'fixed', top: 0, left: 0, width: '100%', background: 'var(--primary-bg)', zIndex: 9999, overflowY: 'auto', scrollSnapType: 'y mandatory', display: 'flex', flexDirection: 'column' }}>
          <button
            onClick={() => setShowPhotoVideo(false)}
            className="back-button-floating" aria-label="Zurück"
            style={{ position: 'fixed' }}
          >
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span>
          </button>
          <PhotoVideo />
        </div>
      )}

      {/* Über Mich */}
      {showAbout && (
        <div className="about-overlay">
          <button
            onClick={() => setShowAbout(false)}
            className="back-button-floating" aria-label="Zurück"
            style={{ position: 'fixed' }}
          >
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>←</span>
          </button>
          <div ref={aboutFitRef} className="about-fit">
            <h2 className="section-heading">Über Mich</h2>
            <MagicBento />
          </div>
        </div>
      )}
    </>
  )
}

export default App
