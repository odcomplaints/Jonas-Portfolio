import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import './FlowingMenu.css';

function FlowingMenu({
  items = [],
  speed = 15,
  textColor = '#fff',
  bgColor = '#060010',
  marqueeBgColor = '#fff',
  marqueeTextColor = '#060010',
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
  const animationRef = useRef(null);
  const [repetitions, setRepetitions] = useState(4);

  const imgList = images.length > 0 ? images : [image]; // Use images array if provided, otherwise fallback to single image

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
    const calculateRepetitions = () => {
      if (!marqueeInnerRef.current) return;

      const marqueeContent = marqueeInnerRef.current.querySelector('.marquee__part');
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
    window.addEventListener('resize', calculateRepetitions);
    return () => window.removeEventListener('resize', calculateRepetitions);
  }, [text, imgList]); 

  useEffect(() => {
    let ctx = gsap.context(() => {
      const setupMarquee = () => {
        if (!marqueeInnerRef.current) return;
        
        const marqueeContent = marqueeInnerRef.current.querySelector('.marquee__part');
        if (!marqueeContent) return;

        const itemWidth = marqueeContent.getBoundingClientRect().width;
        
        // Retry if width is 0 (images loading)
        if (itemWidth === 0) {
            setTimeout(setupMarquee, 100);
            return;
        }

        if (animationRef.current) {
          animationRef.current.kill();
        }

        const width = window.innerWidth;
        const isMobile = width <= 1368;

        // On mobile, force Y visibility
        if (isMobile) {
           gsap.set(marqueeInnerRef.current, { y: 0 });
           gsap.set(marqueeRef.current, { y: 0 });
        }
        
        const loopCount = imgList.length;
        const totalLoopWidth = itemWidth * loopCount;
        
        const dur = speed * loopCount;

        // "reversed" logic is only for Mobile. 
        // Desktop should behave standard (left-running).
        const effectiveReversed = isMobile && reversed;
        
        // Use modifier for seamless looping to prevent "jump" if width calc is slightly off
        // Actually, precise fromTo is best.
        
        if (effectiveReversed) {
           animationRef.current = gsap.fromTo(marqueeInnerRef.current, 
               { x: -totalLoopWidth }, 
               { x: 0, duration: dur, ease: 'none', repeat: -1 }
           );
        } else {
        }

      };

      setupMarquee();
    }, marqueeRef); // Scope to marqueeRef

    const handleResize = () => {
        ctx.revert();
    };
    
    // Add window load event to catch late image loads
    window.addEventListener('load', () => ctx.revert());

    return () => {
      window.removeEventListener('load', () => ctx.revert());
      ctx.revert();
    };
  }, [text, imgList, repetitions, speed, reversed]); // Run effect when dependencies change

  const handleMouseEnter = (ev) => {
    // Disable hover effect on mobile/tablet (screens <= 1368px to cover iPad Pro)
    if (window.innerWidth <= 1368) return;

    if (!itemRef.current || !marqueeRef.current || !marqueeInnerRef.current) return;
    const rect = itemRef.current.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const edge = findClosestEdge(x, y, rect.width, rect.height);

    gsap.timeline({ defaults: animationDefaults })
      .set(marqueeRef.current, { y: edge === 'top' ? '-101%' : '101%' }, 0)
      .set(marqueeInnerRef.current, { y: edge === 'top' ? '101%' : '-101%' }, 0)
      .to([marqueeRef.current, marqueeInnerRef.current], { y: '0%' }, 0);
  };

  const handleMouseLeave = (ev) => {
    // Disable hover effect on mobile/tablet (screens <= 1368px to cover iPad Pro)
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
  );
}

export default FlowingMenu;
