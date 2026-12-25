import {Suspense, useEffect, useRef, useState, type ReactNode} from 'react';

interface LazySectionProps {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
  minHeight?: string;
  className?: string;
}

/**
 * Defers downloading and mounting a React.lazy section until the visitor
 * scrolls close to it (IntersectionObserver). Keeps initial JS tiny.
 */
export function LazySection({
  children,
  fallback = null,
  rootMargin = '500px 0px',
  minHeight = '240px',
  className = '',
}: LazySectionProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (shouldRender) return;
    const node = hostRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      {rootMargin},
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldRender, rootMargin]);

  return (
    <div
      ref={hostRef}
      className={className}
      style={shouldRender ? undefined : {minHeight}}
    >
      {shouldRender ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
}
