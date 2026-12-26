import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDownRight } from 'lucide-react';
import { MatchScene } from './MatchScene';
import { PHASE, smoothstep } from './timeline';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __doltreScene?: MatchScene;
  }
}

const story = [
  { phase: '01 / 04', title: 'Il dischetto.\nIl silenzio.', note: 'PREPARAZIONE' },
  { phase: '02 / 04', title: 'Rincorsa.\nImpatto.', note: 'IL TIRO' },
  { phase: '03 / 04', title: 'La traiettoria\nverso l’incrocio.', note: 'IN VOLO' },
  { phase: '04 / 04', title: 'La rete si gonfia.\nL’archivio si apre.', note: 'ARCHIVIO FOTOGRAFICO' },
];

function phaseForProgress(p: number) {
  if (p < PHASE.prepEnd) return 0;
  if (p < PHASE.kickEnd) return 1;
  if (p < PHASE.impact) return 2;
  return 3;
}

type IntroExperienceProps = {
  reducedMotion: boolean;
};

export default function IntroExperience({ reducedMotion }: IntroExperienceProps) {
  const shellRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [phaseIndex, setPhaseIndex] = useState(0);
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [sceneError, setSceneError] = useState<string | null>(null);
  const [handoffComplete, setHandoffComplete] = useState(false);

  useEffect(() => {
    const shell = shellRef.current;
    const stage = stageRef.current;
    const canvasHost = canvasHostRef.current;
    if (!shell || !stage || !canvasHost) return;

    setSceneError(null);
    setReady(false);
    setLoadProgress(0);

    // Mount a fresh <canvas> per effect lifecycle so React StrictMode double-mount
    // never inherits a previously torn-down WebGL context.
    const canvas = document.createElement('canvas');
    canvas.className = 'intro-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvasHost.replaceChildren(canvas);

    let scene: MatchScene | null = null;
    let lenis: Lenis | null = null;
    let ticker: ((time: number) => void) | null = null;
    let observer: IntersectionObserver | null = null;
    let onVisibility: (() => void) | null = null;
    let onResize: (() => void) | null = null;
    let context: gsap.Context | null = null;
    let introInViewport = true;
    let lastComplete = false;

    const rootEl = document.documentElement;
    if (reducedMotion) {
      rootEl.style.setProperty('--handoff', '1');
      rootEl.style.setProperty('--intro-ui', '1');
    } else {
      rootEl.style.setProperty('--handoff', '0');
      rootEl.style.setProperty('--intro-ui', '1');
    }

    try {
      scene = new MatchScene(canvas, {
        onLoadProgress: (ratio) => setLoadProgress(Math.round(ratio * 100)),
        onReady: () => {
          setLoadProgress(100);
          setReady(true);
          ScrollTrigger.refresh();
          scene?.measureDomTargets();
        },
        onError: (msg) => setSceneError(msg),
      });
      window.__doltreScene = scene;
      scene.render(true);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'WebGL non disponibile su questo dispositivo.';
      console.error('Impossibile inizializzare WebGL:', error);
      setSceneError(msg);
    }

    const applyProgress = (p: number) => {
      scene?.setProgress(p);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, p)})`;
      }
      // Subtle interface presence: near-invisible in Phase A, fades completely during photo emergence
      const handoff = smoothstep(PHASE.handoffStart, PHASE.handoffEnd, p);
      const uiFade = 1 - smoothstep(PHASE.netEnd, PHASE.handoffStart - 0.02, p);
      rootEl.style.setProperty('--handoff', handoff.toFixed(4));
      rootEl.style.setProperty('--intro-ui', uiFade.toFixed(4));

      const complete = p >= PHASE.handoffEnd;
      if (complete !== lastComplete) {
        lastComplete = complete;
        setHandoffComplete(complete);
        // Suspend WebGL completely while browsing the gallery; resume seamlessly on reverse scroll
        scene?.setActive(!complete && introInViewport && document.visibilityState === 'visible');
      }
    };

    if (!reducedMotion) {
      lenis = new Lenis({
        lerp: 0.095,
        smoothWheel: true,
        syncTouch: false,
        autoRaf: false,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.15,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      // Single unified RAF driven exclusively by GSAP ticker
      ticker = (time: number) => {
        lenis?.raf(time * 1000);
        scene?.render();
      };
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);

      const progressProxy = { value: 0 };
      let lastPhase = -1;

      context = gsap.context(() => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: shell,
            start: 'top top',
            end: 'bottom bottom',
            pin: stage,
            pinSpacing: false,
            scrub: 0.55,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const next = phaseForProgress(self.progress);
              if (next !== lastPhase) {
                lastPhase = next;
                setPhaseIndex(next);
              }
            },
          },
        });
        timeline.to(
          progressProxy,
          {
            value: 1,
            ease: 'none',
            onUpdate: () => applyProgress(progressProxy.value),
          },
          0,
        );
      }, shell);

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          introInViewport = Boolean(entry?.isIntersecting);
          scene?.setActive(introInViewport && document.visibilityState === 'visible');
        },
        { threshold: 0.01 },
      );
      observer.observe(shell);

      onVisibility = () => scene?.setActive(document.visibilityState === 'visible' && introInViewport);
      document.addEventListener('visibilitychange', onVisibility);

      onResize = () => scene?.measureDomTargets();
      window.addEventListener('resize', onResize);
    } else {
      scene?.setProgress(0);
      scene?.render(true);
    }

    return () => {
      if (ticker) gsap.ticker.remove(ticker);
      if (context) context.revert();
      observer?.disconnect();
      if (onVisibility) document.removeEventListener('visibilitychange', onVisibility);
      if (onResize) window.removeEventListener('resize', onResize);
      lenis?.destroy();
      lenisRef.current = null;
      if (window.__doltreScene === scene) delete window.__doltreScene;
      scene?.dispose();
      canvas.remove();
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.vars.trigger === shell) trigger.kill();
      });
    };
  }, [reducedMotion]);

  const handleSkip = () => {
    const destination = document.getElementById('gallery');
    if (!destination) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(destination, { duration: 1.15 });
    } else {
      destination.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      ref={shellRef}
      className={`intro-shell ${reducedMotion ? 'intro-shell--reduced' : ''}`}
      aria-label="Sequenza 3D del calcio di rigore"
    >
      <div
        ref={stageRef}
        className={`intro-stage ${reducedMotion ? 'intro-stage--reduced' : ''} ${handoffComplete ? 'intro-stage--complete' : ''}`}
      >
        <div ref={canvasHostRef} className="intro-canvas-host" aria-hidden="true" />
        <div className="intro-vignette" aria-hidden="true" />
        <div className="intro-grain" aria-hidden="true" />

        {!sceneError && (
          <div className={`intro-loader ${ready ? 'intro-loader--hidden' : ''}`} role="status" aria-live="polite" aria-hidden={ready}>
            <span className="intro-loader-label">CARICAMENTO SCENA 3D</span>
            <span className="intro-loader-track">
              <i style={{ transform: `scaleX(${Math.max(0.06, loadProgress / 100)})` }} />
            </span>
          </div>
        )}

        {sceneError && (
          <div className="intro-error" role="alert">
            <span>SCENA 3D NON DISPONIBILE</span>
            <p>{sceneError}</p>
            <button type="button" className="button button--light" onClick={handleSkip}>
              Vai all’archivio fotografico
            </button>
          </div>
        )}

        <header className="intro-topbar">
          <a className="wordmark wordmark--intro" href="#top" aria-label="D.oltre, inizio">
            D<span>.</span>oltre
          </a>
          <div className="intro-match-meta">
            <span>ARCHIVIO FOTOGRAFICO</span>
            <i />
            <span>CALCIO DI RIGORE</span>
          </div>
          <div className="intro-edition">D.OLTRE / 001</div>
        </header>

        <div className={`intro-copy-stack ${phaseIndex === 0 ? 'is-whisper' : ''}`} aria-live="polite">
          {story.map((item, index) => (
            <div
              className={`intro-copy ${phaseIndex === index ? 'is-active' : ''}`}
              key={item.phase}
              aria-hidden={phaseIndex !== index}
            >
              <span className="intro-copy-index">{item.phase} · {item.note}</span>
              <h1>
                {item.title.split('\n').map((line, lineIndex) => (
                  <span key={lineIndex}>{line}</span>
                ))}
              </h1>
            </div>
          ))}
        </div>

        <div className="intro-bottomline">
          <div className="intro-scroll-cue">
            <span className="intro-cue-dot" />
            <span>{reducedMotion ? 'SCOPRI LA GALLERIA' : 'SCORRI PER CALCIARE'}</span>
            <span className="intro-cue-rule" />
          </div>
          <div className="intro-progress">
            <span>{story[phaseIndex].phase}</span>
            <span className="intro-progress-track">
              <i ref={progressBarRef} />
            </span>
            <span>ARCHIVIO</span>
          </div>
        </div>

        <button className="skip-intro" type="button" onClick={handleSkip}>
          Salta intro <ArrowDownRight size={13} strokeWidth={1.7} />
        </button>
      </div>
    </section>
  );
}
