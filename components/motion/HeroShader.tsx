"use client";

import { useRef } from "react";
import { Mesh, Program, Renderer, Texture, Triangle, Vec2 } from "ogl";
import { gsap, motion, registerMotion, ScrollTrigger, useGSAP } from "@/lib/motion";
import { fragment, vertex } from "./shader/evidence.glsl";
import styles from "./motion.module.css";

const renderBudget = {
  maxDpr: 1.5, maxPixelWidth: 840, mobileMaxWidth: 560, softwareMaxWidth: 460,
  mobileBreakpoint: 768, follow: 0.16, minFrameInterval: 32, scrollIdleMs: 120,
};

function rgb(color: string, fallback: string) {
  const hex = /^#[\da-f]{6}$/i.test(color.trim()) ? color.trim() : fallback;
  return [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
}

export default function HeroShader() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const element = canvas.current;
    const stage = element?.parentElement;
    if (!element || !stage) return;
    const firstContext = element.getContext("webgl", { alpha: false, depth: false, antialias: false, powerPreference: "low-power" });
    if (!firstContext || firstContext.isContextLost() || !firstContext.getExtension("OES_vertex_array_object")) {
      element.dataset.shaderFallback = "webgl";
      return;
    }
    registerMotion();

    const renderer = new Renderer({
      canvas: element, webgl: 1, alpha: false, depth: false, antialias: false,
      premultipliedAlpha: false, powerPreference: "low-power",
    });
    const { gl } = renderer;
    const details = gl.getExtension("WEBGL_debug_renderer_info");
    const software = details && /swiftshader|llvmpipe|software/i.test(gl.getParameter(details.UNMASKED_RENDERER_WEBGL));
    const geometry = new Triangle(gl);
    const texture = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR });
    // OGL otherwise attempts to set TEXTURE_WRAP_R on WebGL 1's 2D texture.
    Object.assign(texture.state, { wrapR: texture.wrapR });
    const css = getComputedStyle(stage);
    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new Vec2(1, 1) },
      uPointer: { value: new Vec2(0.52, 0.53) },
      uScroll: { value: 0 },
      uReveal: { value: 0 },
      uTrace: { value: texture },
      uPalette: { value: [
        ...rgb(css.getPropertyValue("--paper"), "#f8efe4"),
        ...rgb(css.getPropertyValue("--ink"), "#231e1a"),
        ...rgb(css.getPropertyValue("--signal"), "#b6ee4e"),
      ] },
    };
    const program = new Program(gl, { vertex, fragment, uniforms, cullFace: false, depthTest: false, depthWrite: false });
    if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
      element.dataset.shaderFallback = "compile";
      geometry.remove();
      program.remove();
      gl.deleteTexture(texture.texture);
      return;
    }
    const mesh = new Mesh(gl, { geometry, program });
    const image = new window.Image();
    const pointer = new Vec2(0.52, 0.53);
    let reveal: gsap.core.Tween | undefined;
    let frame = 0;
    let scrollIdle = 0;
    let elapsed = 0;
    let lastFrame = 0;
    let onScreen = false;
    let ready = false;
    let lost = false;
    let hasSize = false;
    let scrolling = false;

    function draw(now: number) {
      if (!element) return;
      frame = 0;
      if (!ready || !onScreen || !hasSize || document.hidden || lost || scrolling) return;
      const delta = lastFrame ? now - lastFrame : renderBudget.minFrameInterval;
      if (delta >= renderBudget.minFrameInterval) {
        elapsed += Math.min(delta, 50) / 1000;
        lastFrame = now;
        uniforms.uTime.value = elapsed;
        uniforms.uPointer.value.lerp(pointer, renderBudget.follow);
        renderer.render({ scene: mesh });
        if (!element.hasAttribute("data-shader-active")) {
          element.dataset.shaderActive = "";
          reveal = gsap.to(uniforms.uReveal, { value: 1, duration: motion.time.intro, ease: motion.ease.expo });
        }
      }
      frame = window.requestAnimationFrame(draw);
    }

    function sync() {
      if (!element) return;
      if (ready && onScreen && hasSize && !document.hidden && !lost && !scrolling) {
        reveal?.resume();
        element.dataset.shaderRunning = "";
        if (!frame) frame = window.requestAnimationFrame(draw);
      } else {
        window.cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
        reveal?.pause();
        delete element.dataset.shaderRunning;
      }
    }

    function keepLastFrameDuringScroll() {
      if (!onScreen) return;
      if (!scrolling) {
        scrolling = true;
        sync();
      }
      window.clearTimeout(scrollIdle);
      scrollIdle = window.setTimeout(() => { scrolling = false; sync(); }, renderBudget.scrollIdleMs);
    }

    function resize() {
      if (!stage) return;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      hasSize = width > 0 && height > 0;
      if (hasSize) {
        const deviceWidth = width < renderBudget.mobileBreakpoint ? renderBudget.mobileMaxWidth : renderBudget.maxPixelWidth;
        const pixelWidth = software ? Math.min(deviceWidth, renderBudget.softwareMaxWidth) : deviceWidth;
        renderer.dpr = Math.min(window.devicePixelRatio || 1, renderBudget.maxDpr, pixelWidth / width);
        renderer.setSize(width, height);
        uniforms.uResolution.value.set(gl.canvas.width, gl.canvas.height);
      }
      sync();
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !stage) return;
      const bounds = stage.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      pointer.set((event.clientX - bounds.left) / bounds.width, 1 - (event.clientY - bounds.top) / bounds.height);
    }

    function resetPointer() { pointer.set(0.52, 0.53); }

    function contextLost(event: Event) {
      event.preventDefault();
      lost = true;
      if (element) {
        delete element.dataset.shaderActive;
        element.dataset.shaderFallback = "context-lost";
      }
      sync();
    }

    const bounds = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
    const trigger = ScrollTrigger.create({
      trigger: stage, start: "top bottom", end: "bottom top",
      onUpdate: ({ progress }) => { uniforms.uScroll.value = progress; },
    });

    image.onload = () => { texture.image = image; ready = true; sync(); };
    image.onerror = () => { element.dataset.shaderFallback = "texture"; };
    image.src = "/assets/trace.webp";
    resize();
    bounds.observe(stage);
    visibility.observe(stage);
    stage.addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerleave", resetPointer);
    element.addEventListener("webglcontextlost", contextLost);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("scroll", keepLastFrameDuringScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(scrollIdle);
      bounds.disconnect();
      visibility.disconnect();
      trigger.kill();
      reveal?.kill();
      image.onload = null;
      image.onerror = null;
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", resetPointer);
      element.removeEventListener("webglcontextlost", contextLost);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", keepLastFrameDuringScroll);
      delete element.dataset.shaderActive;
      delete element.dataset.shaderRunning;
      geometry.remove();
      program.remove();
      gl.deleteTexture(texture.texture);
    };
  }, { scope: canvas });

  return <canvas className={styles.canvas} ref={canvas} aria-hidden="true" data-evidence-shader />;
}
