// Keeps phones from zooming the page. The game picture ignores pinches, so a zoomed page would be stuck.
(() => {
  "use strict";
  const stop = (event) => { if (event.cancelable) event.preventDefault(); };
  ["gesturestart", "gesturechange"].forEach((name) => document.addEventListener(name, stop, { passive: false })); // iPhone and iPad
  document.addEventListener("touchmove", (event) => { if (event.touches.length > 1) stop(event); }, { passive: false });
  document.addEventListener("dblclick", stop);

  // If a phone zooms anyway, writing the page's scale again puts it back.
  const view = window.visualViewport;
  const meta = document.querySelector("meta[name=viewport]");
  const wanted = meta.content;
  let timer = 0;
  function reset() {
    if (!view || view.scale < 1.02 || !matchMedia("(pointer: coarse)").matches) return;
    meta.content = wanted + ", minimum-scale=1";
    setTimeout(() => { meta.content = wanted; scrollTo(0, scrollY); }, 60);
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(reset, 250); };
  if (view) view.addEventListener("resize", later);
  addEventListener("orientationchange", later);
  addEventListener("pageshow", later);
})();
