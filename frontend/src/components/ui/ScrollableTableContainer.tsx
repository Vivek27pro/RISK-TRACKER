import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface ScrollableTableContainerProps {
  children: React.ReactNode;
  maxHeight?: string;
  className?: string;
  showProgress?: boolean;
}

export function ScrollableTableContainer({
  children,
  maxHeight = '420px',
  className = '',
  showProgress = true
}: ScrollableTableContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showTopShadow, setShowTopShadow] = useState(false);
  const [showBottomShadow, setShowBottomShadow] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    setShowTopShadow(scrollTop > 5);
    setShowBottomShadow(scrollTop + clientHeight < scrollHeight - 5);
    const total = scrollHeight - clientHeight;
    setScrollProgress(total > 0 ? (scrollTop / total) * 100 : 0);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    
    // Initial calculation
    handleScroll();

    el.addEventListener('scroll', handleScroll, { passive: true });
    
    const observer = new ResizeObserver(() => {
      handleScroll();
    });
    observer.observe(el);

    // Observe children updates as well
    const childObserver = new MutationObserver(() => {
      handleScroll();
    });
    childObserver.observe(el, { childList: true, subtree: true });

    return () => {
      el.removeEventListener('scroll', handleScroll);
      observer.disconnect();
      childObserver.disconnect();
    };
  }, [children]);

  return (
    <div className={`relative flex flex-col w-full group/scroll ${className}`}>
      {/* Scroll Progress Bar */}
      {showProgress && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-slate-100/50 z-30 overflow-hidden rounded-t">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
            style={{ width: `${scrollProgress}%` }}
            animate={{ width: `${scrollProgress}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
      )}

      {/* Top Gradient Shadow */}
      <div
        className={`absolute top-0 left-0 right-0 h-8 pointer-events-none z-20 bg-gradient-to-b from-slate-200/30 to-transparent transition-opacity duration-300 ${
          showTopShadow ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Bottom Gradient Shadow */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-8 pointer-events-none z-20 bg-gradient-to-t from-slate-200/30 to-transparent transition-opacity duration-300 ${
          showBottomShadow ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Main Scrollable Viewport */}
      <div
        ref={containerRef}
        style={{ maxHeight }}
        className="w-full overflow-y-auto overflow-x-auto premium-scrollbar premium-scrollbar-autohide will-change-transform scroll-smooth relative z-10"
      >
        {children}
      </div>
    </div>
  );
}
