// Trạng thái dùng chung giữa các module chuyển động (được tải động).
export const scene = {
  /** Tiến độ cuộn cảnh particle, 0 → 1 */
  morph: 0,
  /** Con trỏ chuẩn hoá -1 → 1 */
  pointerX: 0,
  pointerY: 0,
};

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isSmallScreen(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;
}

/** Ước lượng cấp thiết bị: 0 = yếu, 1 = trung bình, 2 = mạnh */
export function deviceTier(): 0 | 1 | 2 {
  if (typeof navigator === "undefined") return 1;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const small = isSmallScreen();
  if (cores <= 4 || mem <= 2) return 0;
  if (small || cores <= 6) return 1;
  return 2;
}

/** Trình kết xuất phần mềm (SwiftShader, llvmpipe…) rất chậm → giảm chất lượng mạnh. */
export function isSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    return /swiftshader|llvmpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/** Gọi cb khi phần tử trong/ngoài vùng nhìn + tab hiện/ẩn. Trả về hàm huỷ. */
export function watchActive(el: Element, cb: (active: boolean) => void, rootMargin = "0px"): () => void {
  let inView = false;
  const emit = () => cb(inView && document.visibilityState === "visible");
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) inView = e.isIntersecting;
      emit();
    },
    { rootMargin },
  );
  io.observe(el);
  document.addEventListener("visibilitychange", emit);
  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", emit);
  };
}
