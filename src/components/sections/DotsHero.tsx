import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import TextLink from '../ui/TextLink';
import { captionAt, clamp01, createScene, fontReady, formatMinutes, minutesAt, ramp } from '../hero/scene';

/*
 * The hero. Ivan's name is set in plain black type; the cursor breaks it into
 * dots, and scrolling turns those dots into LionCity's tutors on a map of
 * Singapore. Every line of text is real HTML over the canvas. Reduced motion
 * gets the same story as three still pictures.
 */

const LIVE_URL = 'https://www.lioncitytutors.com/';
const RESUME_URL = `${import.meta.env.BASE_URL}Ivan_Fang_Resume.pdf`;

const COLUMN = 'left-[max(24px,calc((100%-1120px)/2))] right-[max(24px,calc((100%-1120px)/2))]';
const SAY =
  'max-w-[23em] text-pretty text-[clamp(1.375rem,2.3vw,2rem)] font-medium leading-[1.28] tracking-[-0.018em]';

const INTRO_AT = 'top-[52%] min-[801px]:top-[66%]';
const LOW = 'bottom-[8vh]';
const ASK_AT =
  'bottom-[8vh] min-[801px]:bottom-auto min-[801px]:right-auto min-[801px]:top-1/2 min-[801px]:w-[min(340px,30vw)] min-[801px]:-translate-y-1/2';

const TUTORS_LINE = 'LionCity Tutors has over 400 tutors.';

const Intro = () => (
  <>
    <p className={SAY}>I study computer science at UCLA, interned at Amazon, and run a tutoring company in Singapore.</p>
    <TextLink className="mt-4" href={RESUME_URL}>
      Resume
    </TextLink>
  </>
);

const Ending = () => (
  <>
    <p className={SAY}>We’ve matched over 100 families in the last three months.</p>
    <TextLink className="mt-4" href={LIVE_URL}>
      Visit LionCity Tutors
    </TextLink>
  </>
);

const CLOCK =
  'mb-4 whitespace-nowrap text-[clamp(3.5rem,6.4vw,5.75rem)] font-medium leading-none tracking-[-0.045em] tabular-nums';

const MovingHero: React.FC = () => {
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const tutors = useRef<HTMLDivElement>(null);
  const ask = useRef<HTMLDivElement>(null);
  const ending = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLParagraphElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const sectionEl = section.current!;
    const pinEl = pin.current!;
    const scene = createScene(canvas.current!);
    let mouse: { x: number; y: number } | null = null;
    let raf = 0;
    let started = 0;
    let last = 0;
    let progress = -1;
    let onScreen = true;
    let ready = false;

    const show = (el: HTMLElement | null, opacity: number) => {
      if (!el) return;
      el.style.opacity = String(opacity);
      el.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
    };
    const write = (el: HTMLElement | null, text: string) => {
      if (el && el.textContent !== text) el.textContent = text;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      started ||= now;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const box = sectionEl.getBoundingClientRect();
      const goal = clamp01(-box.top / (box.height - pinEl.clientHeight));
      // Ease toward the scroll position, but start on it when the page reloads part-way down.
      progress = progress < 0 ? goal : progress + (goal - progress) * (1 - Math.exp(-dt * 9));
      const p = progress;
      const offset = pinEl.getBoundingClientRect().top;
      scene.draw({
        progress: p,
        time: (now - started) / 1000,
        dt,
        pointer: mouse && { x: mouse.x, y: mouse.y - offset },
      });

      const minutes = minutesAt(p);
      show(intro.current, 1 - ramp(p, 0.03, 0.08));
      show(tutors.current, ramp(p, 0.2, 0.25) * (1 - ramp(p, 0.31, 0.35)));
      show(ask.current, ramp(p, 0.37, 0.41) * (1 - ramp(p, 0.72, 0.755)));
      show(ending.current, ramp(p, 0.84, 0.9));
      write(clock.current, formatMinutes(minutes));
      write(caption.current, captionAt(minutes));
    };

    const update = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (ready && onScreen) raf = requestAnimationFrame(frame);
    };

    const resizer = new ResizeObserver(() => ready && scene.resize(pinEl.clientWidth, pinEl.clientHeight));
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    let cancelled = false;
    fontReady().then(() => {
      if (cancelled) return;
      ready = true;
      scene.resize(pinEl.clientWidth, pinEl.clientHeight);
      resizer.observe(pinEl);
      watcher.observe(sectionEl);
      update();
    });

    const move = (e: PointerEvent) => (mouse = { x: e.clientX, y: e.clientY });
    const leave = () => (mouse = null);
    const lift = (e: PointerEvent) => e.pointerType !== 'mouse' && leave();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', lift);
    window.addEventListener('pointercancel', leave);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      resizer.disconnect();
      watcher.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', lift);
      window.removeEventListener('pointercancel', leave);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <section ref={section} id="hero" className="relative h-[520vh] bg-white font-hanken text-black">
      <div ref={pin} className="sticky top-0 h-svh overflow-hidden">
        <h1 className="sr-only">Ivan Fang</h1>
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        <div ref={intro} className={`absolute ${COLUMN} ${INTRO_AT}`}>
          <Intro />
        </div>
        <div ref={tutors} className={`invisible absolute ${COLUMN} ${LOW}`}>
          <p className={SAY}>{TUTORS_LINE}</p>
        </div>
        <div ref={ask} className={`invisible absolute ${COLUMN} ${ASK_AT}`}>
          <p ref={clock} className={CLOCK} />
          <p ref={caption} className={`${SAY} min-h-[2.6em]`} />
        </div>
        <div ref={ending} className={`invisible absolute ${COLUMN} ${LOW}`}>
          <Ending />
        </div>
      </div>
    </section>
  );
};

/** One frame of the story, for people who've asked for less motion. */
const Still: React.FC<{ progress: number; at: string; children: React.ReactNode }> = ({ progress, at, children }) => {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = box.current!;
    const scene = createScene(canvas.current!, { still: true });
    const resizer = new ResizeObserver(() => {
      scene.resize(el.clientWidth, el.clientHeight);
      scene.draw({ progress, time: 0, dt: 0, pointer: null });
    });
    let cancelled = false;
    fontReady().then(() => !cancelled && resizer.observe(el));
    return () => {
      cancelled = true;
      resizer.disconnect();
    };
  }, [progress]);
  return (
    <div ref={box} className="relative h-svh overflow-hidden">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div className={`absolute ${COLUMN} ${at}`}>{children}</div>
    </div>
  );
};

const StillHero: React.FC = () => (
  <section id="hero" className="bg-white font-hanken text-black">
    <h1 className="sr-only">Ivan Fang</h1>
    <Still progress={0} at={INTRO_AT}>
      <Intro />
    </Still>
    <Still progress={0.7} at={ASK_AT}>
      <p className={CLOCK}>45 min</p>
      <p className={SAY}>
        {TUTORS_LINE} A parent in Punggol asked for one, we messaged 14 nearby, and three said yes.
      </p>
    </Still>
    <Still progress={1} at={LOW}>
      <Ending />
    </Still>
  </section>
);

const DotsHero: React.FC = () => (useReducedMotion() ? <StillHero /> : <MovingHero />);

export default DotsHero;
