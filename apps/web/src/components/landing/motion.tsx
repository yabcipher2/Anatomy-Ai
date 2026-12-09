import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

/**
 * Landing page motion primitives.
 *
 * Everything animates `opacity` and `transform` only, uses IntersectionObserver
 * so motion starts when a section actually becomes visible, and collapses to the
 * final state when the visitor prefers reduced motion.
 */

/** True when the visitor asked the OS to reduce motion. */
export const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);

    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    }

    // Safari < 14 fallback.
    query.addListener(onChange);
    return () => query.removeListener(onChange);
  }, []);

  return reduced;
};

/** Observes an element and reports when it enters the viewport. */
export const useInView = <T extends HTMLElement>(threshold = 0.15, once = true) => {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin: '0px 0px -6% 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, once]);

  return [ref, inView] as const;
};

export type RevealDir = 'up' | 'down' | 'start' | 'end' | 'fade' | 'scale';

interface RevealProps {
  children: ReactNode;
  /** Delay in milliseconds, applied through a CSS custom property. */
  delay?: number;
  dir?: RevealDir;
  className?: string;
  threshold?: number;
}

/** Fades + translates its children in once they scroll into view. */
export const Reveal = ({
  children,
  delay = 0,
  dir = 'up',
  className = '',
  threshold = 0.12,
}: RevealProps) => {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(threshold);

  return (
    <div
      ref={ref}
      className={`landing-reveal ${className}`}
      data-dir={dir}
      data-visible={reduced || inView ? 'true' : 'false'}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
};

interface AnimatedHeadlineProps {
  line1: string;
  line2?: string;
  className?: string;
  lineClassName?: string;
  /** Delay before the first word starts, in milliseconds. */
  baseDelay?: number;
  /** Extra delay between consecutive words, in milliseconds. */
  step?: number;
}

/**
 * Word-by-word 3D entrance for the hero headline.
 *
 * Words are split on whitespace only and kept as inline-blocks inside the normal
 * text flow, so Arabic shaping and RTL word order are preserved (joining never
 * crosses a space). No character-level splitting is used.
 */
export const AnimatedHeadline = ({
  line1,
  line2,
  className = '',
  lineClassName = '',
  baseDelay = 260,
  step = 95,
}: AnimatedHeadlineProps) => {
  const words1 = line1.trim().split(/\s+/).filter(Boolean);
  const words2 = (line2 ?? '').trim().split(/\s+/).filter(Boolean);

  let index = 0;
  const wordStyle = (): CSSProperties =>
    ({
      '--word-index': index++,
      '--word-base': `${baseDelay}ms`,
      '--word-step': `${step}ms`,
      animationDelay: `${baseDelay + (index - 1) * step}ms`,
    }) as CSSProperties;

  return (
    <h1 className={className}>
      <span className={`landing-headline-line ${lineClassName}`}>
        {words1.map((word, position) => (
          <Fragment key={`a-${index}-${word}`}>
            {/* A real space node keeps the accessible name and copy-paste correct. */}
            {position > 0 ? ' ' : null}
            <span className="landing-word" style={wordStyle()}>
              {word}
            </span>
          </Fragment>
        ))}
      </span>
      {words2.length > 0 ? ' ' : null}
      {words2.length > 0 && (
        <span className={`landing-headline-line ${lineClassName}`}>
          {words2.map((word, position) => (
            <Fragment key={`b-${index}-${word}`}>
              {position > 0 ? ' ' : null}
              <span className="landing-word landing-word--accent" style={wordStyle()}>
                {word}
              </span>
            </Fragment>
          ))}
        </span>
      )}
    </h1>
  );
};

interface CountUpProps {
  /** Numeric strings count up; anything else (for example "3D") renders as-is. */
  value: string;
  duration?: number;
  className?: string;
}

/** Counts a numeric stat up from zero the first time it becomes visible. */
export const CountUp = ({ value, duration = 1100, className = '' }: CountUpProps) => {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLSpanElement>(0.5);
  const target = Number.parseInt(value, 10);
  const numeric = Number.isFinite(target) && String(target) === value.trim();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!numeric || !inView || reduced) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(String(Math.round(target * eased)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    setDisplay('0');
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, inView, numeric, reduced, target, value]);

  return (
    <span ref={numeric ? ref : undefined} className={className}>
      {numeric ? display : value}
    </span>
  );
};

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum rotation in degrees at the card corners. */
  max?: number;
}

/**
 * Subtle pointer-following 3D tilt with a soft spotlight.
 * Mouse pointers only — touch and reduced-motion visitors get a flat card.
 */
export const TiltCard = ({ children, className = '', max = 5 }: TiltCardProps) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const frame = useRef(0);

  useEffect(() => {
    const frameRef = frame;
    return () => {
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse') return;
    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      node.style.setProperty('--tilt-x', `${(-py * max).toFixed(2)}deg`);
      node.style.setProperty('--tilt-y', `${(px * max).toFixed(2)}deg`);
      node.style.setProperty('--tilt-glow-x', `${((px + 0.5) * 100).toFixed(1)}%`);
      node.style.setProperty('--tilt-glow-y', `${((py + 0.5) * 100).toFixed(1)}%`);
      node.dataset.tilting = 'true';
    });
  };

  const reset = () => {
    const node = ref.current;
    if (!node) return;
    cancelAnimationFrame(frame.current);
    node.style.removeProperty('--tilt-x');
    node.style.removeProperty('--tilt-y');
    delete node.dataset.tilting;
  };

  return (
    <div
      ref={ref}
      className={`landing-tilt ${className}`}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
    </div>
  );
};
