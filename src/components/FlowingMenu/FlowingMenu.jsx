import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import './FlowingMenu.css';

function FlowingMenu({
  items = [],
  speed = 15,
  textColor = '#fff',
  bgColor = '#0d1b2a',
  marqueeBgColor = '#fff',
  marqueeTextColor = '#0d1b2a',
  borderColor = '#fff'
}) {
  return (
    <div className="menu-wrap" style={{ backgroundColor: bgColor }}>
      <nav className="menu">
        {items.map((item, idx) => (
          <MenuItem
            key={idx}
            {...item}
            speed={speed}
            reversed={idx % 2 !== 0} // Alternate direction: Odd indices (1, 3...) reversed
            textColor={textColor}
            marqueeBgColor={marqueeBgColor}
            marqueeTextColor={marqueeTextColor}
            borderColor={borderColor}
          />
        ))}
      </nav>
    </div>
  );
}

function MenuItem({ link, text, image, images = [], speed, reversed = false, textColor, marqueeBgColor, marqueeTextColor, borderColor, onClick }) {
  const itemRef = useRef(null);
  const marqueeRef = useRef(null);
  const marqueeInnerRef = useRef(null);
  const scrollRef = useRef(null); // New ref for the scrolling content
  const animationRef = useRef(null);
  const [repetitions, setRepetitions] = useState(4);

  const imgList = images.length > 0 ? images : [image]; 

  const animationDefaults = { duration: 0.6, ease: 'expo' };

  const findClosestEdge = (mouseX, mouseY, width, height) => {
    const topEdgeDist = distMetric(mouseX, mouseY, width / 2, 0);
    const bottomEdgeDist = distMetric(mouseX, mouseY, width / 2, height);
    return topEdgeDist < bottomEdgeDist ? 'top' : 'bottom';
  };

  const distMetric = (x, y, x2, y2) => {
    const xDiff = x - x2;
    const yDiff = y - y2;
    return xDiff * xDiff + yDiff * yDiff;
  };

  const handleClick = (e) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
  }

  useEffect(() => {
    // RECALCULATE REPETITIONS
    const calculateRepetitions = () => {
      if (!scrollRef.current) return;

      const marqueeContent = scrollRef.current.querySelector('.marquee__part');
      if (!marqueeContent) return;

      const itemWidth = marqueeContent.getBoundingClientRect().width;
      const viewportWidth = window.innerWidth;
      
      const loopCount = imgList.length;
      const visibleItems = Math.ceil(viewportWidth / itemWidth);

      // Needed: visible items + full loop cycle + buffer
      const needed = visibleItems + loopCount + 4;
      setRepetitions(Math.max(4, needed)); 
    };

    calculateRepetitions();
    
    // Add multiple triggers for robust calculation
    window.addEventListener('resize', calculateRepetitions);
    document.fonts.ready.then(calculateRepetitions);
    setTimeout(calculateRepetitions, 500); // Fail-safe for slow component mounting

    return () => window.removeEventListener('resize', calculateRepetitions);
  }, [text, imgList]); 

  useEffect(() => {
    let ctx = gsap.context(() => {
      const setupMarquee = () => {
        if (!scrollRef.current) return;
        
        const marqueeContent = scrollRef.current.querySelector('.marquee__part');
        if (!marqueeContent) return;

        const itemWidth = marqueeContent.getBoundingClientRect().width;
        
        if (itemWidth === 0) {
            setTimeout(setupMarquee, 100);
            return;
        }

        if (animationRef.current) {
          animationRef.current.kill(); // Kill previous animation instance
        }

        const width = window.innerWidth;
        const isMobile = width <= 1368;

        // Reset any leftover transforms from previous logic if necessary
        // But since we are targeting scrollRef which is fresh, it should be fine.
        
        const loopCount = imgList.length;
        const percentChange = (loopCount / repetitions) * 100;
        const dur = speed * loopCount;

        const effectiveReversed = isMobile && reversed;

        // Animate the SCROLL CONTAINER (scrollRef), NOT the inner wrapper
        // Stop the flowing effect as requested
        /*
        if (effectiveReversed) {
           animationRef.current = gsap.fromTo(scrollRef.current, 
               { xPercent: -percentChange }, 
               { xPercent: 0, duration: dur, ease: 'none', repeat: -1 }
           );
        } else {
           animationRef.current = gsap.fromTo(scrollRef.current, 
               { xPercent: 0 }, 
               { xPercent: -percentChange, duration: dur, ease: 'none', repeat: -1 }
           );
        }
        */

      };

      setupMarquee();
      const handleResize = () => setupMarquee();
      window.addEventListener('resize', handleResize);
      
      return () => window.removeEventListener('resize', handleResize);
    }, marqueeRef); 

    return () => ctx.revert();
  }, [text, imgList, repetitions, speed, reversed]);

  const handleMouseEnter = (ev) => {
    if (window.innerWidth <= 1368) return;
    if (!itemRef.current || !marqueeRef.current || !marqueeInnerRef.current) return;
    
    const rect = itemRef.current.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const edge = findClosestEdge(x, y, rect.width, rect.height);

    // Target only the curtain (marqueeRef) and the reveal sheet (marqueeInnerRef)
    // Do NOT touch scrollRef here.
    gsap.timeline({ defaults: animationDefaults })
      .set(marqueeRef.current, { y: edge === 'top' ? '-101%' : '101%' }, 0)
      .set(marqueeInnerRef.current, { y: edge === 'top' ? '101%' : '-101%' }, 0)
      .to([marqueeRef.current, marqueeInnerRef.current], { y: '0%' }, 0);
  };

  const handleMouseLeave = (ev) => {
    if (window.innerWidth <= 1368) return;
    if (!itemRef.current || !marqueeRef.current || !marqueeInnerRef.current) return;
    
    const rect = itemRef.current.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const edge = findClosestEdge(x, y, rect.width, rect.height);

    gsap.timeline({ defaults: animationDefaults })
      .to(marqueeRef.current, { y: edge === 'top' ? '-101%' : '101%' }, 0)
      .to(marqueeInnerRef.current, { y: edge === 'top' ? '101%' : '-101%' }, 0);
  };

  return (
    <div className="menu__item" ref={itemRef} style={{ borderColor }}>
      <a
        className="menu__item-link"
        href={link}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        style={{ color: textColor }}
      >
        {text}
      </a>
      <div className="marquee" ref={marqueeRef} style={{ backgroundColor: marqueeBgColor }}>
        <div className="marquee__inner-wrap">
          <div className="marquee__inner" ref={marqueeInnerRef} aria-hidden="true">
            <div className="marquee__scroll" ref={scrollRef}>
              {[...Array(repetitions)].map((_, idx) => {
                const currentImg = imgList[idx % imgList.length];
                return (
                  <div className="marquee__part" key={idx} style={{ color: marqueeTextColor }}>
                    <span>{text}</span>
                    <div className="marquee__img" style={{ backgroundImage: `url(${currentImg})` }} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FlowingMenu;
