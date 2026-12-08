/** Chạy cb sau khi trang đã hiển thị (sau sự kiện load + lúc rảnh). Trả về hàm huỷ. */
export function afterFirstPaint(cb: () => void, timeout = 1200): () => void {
  let idle = 0;
  let done = false;
  const w = window as Window & {
    requestIdleCallback?: (fn: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  const run = () => {
    if (done) return;
    done = true;
    cb();
  };
  const schedule = () => {
    if (w.requestIdleCallback) idle = w.requestIdleCallback(run, { timeout });
    else idle = window.setTimeout(run, 200);
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    done = true;
    window.removeEventListener("load", schedule);
    if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
    clearTimeout(idle);
  };
}

/** Chạy cb ở tương tác đầu tiên của người dùng (cuộn, chạm, phím) — hoặc khi gọi trigger(). */
export function onFirstInteraction(cb: () => void): () => void {
  const events = ["scroll", "wheel", "touchstart", "pointerdown", "keydown"] as const;
  let done = false;
  const fire = () => {
    if (done) return;
    done = true;
    cleanup();
    cb();
  };
  const cleanup = () => events.forEach((e) => window.removeEventListener(e, fire));
  events.forEach((e) => window.addEventListener(e, fire, { passive: true, once: true }));
  // Nếu trang được mở giữa chừng (đã cuộn), chạy ngay.
  if (window.scrollY > 0) queueMicrotask(fire);
  return () => {
    done = true;
    cleanup();
  };
}
