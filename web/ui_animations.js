const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const frameJobs = new WeakMap();
const timerJobs = new WeakMap();

export function animateValue(element, end, suffix = "", decimals = 0, duration = 680) {
  if (!element) return;
  const target = Number(end);
  if (!Number.isFinite(target)) { element.textContent = "—"; return; }
  const safeDecimals = Number.isInteger(decimals) && decimals >= 0 && decimals <= 6 ? decimals : 0;
  const safeDuration = Number.isFinite(duration) && duration >= 0 ? duration : 680;
  cancelValueAnimation(element);
  if (reducedMotion() || safeDuration === 0 || typeof requestAnimationFrame !== "function") {
    element.textContent = target.toFixed(safeDecimals) + suffix; return;
  }
  const start = performance.now();
  const from = Number(element.dataset.currentValue || 0);
  const state = { id: 0, cancelled: false };
  frameJobs.set(element, state);
  const step = now => {
    if (state.cancelled || frameJobs.get(element) !== state) return;
    const progress = Math.min(1, Math.max(0, (now - start) / safeDuration));
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = from + (target - from) * eased;
    element.textContent = value.toFixed(safeDecimals) + suffix;
    if (progress < 1) state.id = requestAnimationFrame(step);
    else { element.dataset.currentValue = String(target); frameJobs.delete(element); }
  };
  state.id = requestAnimationFrame(step);
}
export function scheduleElement(element, callback, delay = 0) {
  if (!element || typeof callback !== "function") return;
  const safeDelay = Number.isFinite(delay) && delay >= 0 ? delay : 0;
  const previous = timerJobs.get(element);
  if (previous) clearTimeout(previous);
  const timer = setTimeout(() => {
    if (timerJobs.get(element) !== timer) return;
    timerJobs.delete(element);
    callback();
  }, safeDelay);
  timerJobs.set(element, timer);
}
export function cancelValueAnimation(element) {
  const state = frameJobs.get(element);
  if (state) { state.cancelled = true; if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(state.id); frameJobs.delete(element); }
  const timer = timerJobs.get(element);
  if (timer) { clearTimeout(timer); timerJobs.delete(element); }
}
export function observeTabIndicator(tabs, indicator, activeSelector = ".tab.active") {
  if (!tabs || !indicator) return () => {};
  let disposed = false;
  const update = () => {
    if (disposed) return;
    const active = tabs.querySelector(activeSelector);
    if (!active) return;
    const parent = tabs.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    indicator.style.width = rect.width + "px";
    indicator.style.transform = `translateX(${rect.left - parent.left}px)`;
  };
  const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
  observer?.observe(tabs);
  [...tabs.querySelectorAll(".tab")].forEach(tab => observer?.observe(tab));
  window.addEventListener("resize", update, { passive:true });
  update();
  return () => { disposed = true; observer?.disconnect(); window.removeEventListener("resize", update); };
}
export async function copyText(text, { onSuccess, onError } = {}) {
  const value = String(text ?? "");
  if (!value) { onError?.(new Error("Nothing to copy.")); return false; }
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText && (typeof window === "undefined" || window.isSecureContext)) {
      await navigator.clipboard.writeText(value);
    } else if (typeof document !== "undefined") {
      const field = document.createElement("textarea");
      field.value = value; field.setAttribute("readonly", "");
      field.style.position = "fixed"; field.style.opacity = "0"; field.style.pointerEvents = "none";
      document.body.appendChild(field); field.select();
      const copied = typeof document.execCommand === "function" && document.execCommand("copy");
      field.remove();
      if (!copied) throw new Error("Clipboard access is unavailable in this context.");
    } else throw new Error("Clipboard is unavailable outside a browser.");
    onSuccess?.(); return true;
  } catch (error) { onError?.(error); return false; }
}

export function animateDonut(element, duration = 700) {
  if (!element || typeof element.getTotalLength !== "function") return;
  const reduce = reducedMotion();
  let length = 0;
  try { length = element.getTotalLength(); } catch { return; }
  if (!Number.isFinite(length) || length <= 0) return;
  element.style.strokeDasharray = String(length);
  element.style.strokeDashoffset = String(length);
  if (reduce || typeof requestAnimationFrame !== "function") { element.style.strokeDashoffset = "0"; return; }
  const start = performance.now();
  const step = now => { const progress = Math.min(1, Math.max(0, (now-start)/duration)); const eased=1-Math.pow(1-progress,3); element.style.strokeDashoffset=String(length*(1-eased)); if(progress<1)requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
