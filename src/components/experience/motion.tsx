import { useCallback, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, useLenis } from "lenis/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const LENIS_OPTIONS = {
  autoRaf: true,
  lerp: 0.085,
  anchors: true,
};

export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <ReactLenis root options={LENIS_OPTIONS}>
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}

function ScrollTriggerSync() {
  const sync = useCallback(() => {
    ScrollTrigger.update();
  }, []);
  useLenis(sync, []);
  return null;
}

export function useScrollTo() {
  const lenis = useLenis();

  return (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -80, duration: 0.85 });
    else target.scrollIntoView();
  };
}

export function refreshMotion() {
  if (typeof window === "undefined") return;
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
}

let refreshTimer = 0;
