import Link from "next/link";
import { SITE } from "@/lib/site";
import HeroShader from "@/components/HeroShader";
import ParticleStage from "@/components/ParticleStage";
import Experience from "@/components/Experience";
import { GitHubIcon, MailIcon, ArrowUpRightIcon, PenIcon } from "@/components/icons";

const NAME_WORDS = ["Huỳnh", "Xuân", "Nhã"];

const WORDS = ["Ý tưởng.", "Code.", "Sản phẩm."];

// x, y: vị trí tương đối với điểm tụ (đơn vị vmin); z: độ sâu ban đầu (px)
const SKILLS: { label: string; x: number; y: number; z: number; tone: "solid" | "outline" | "glow" }[] = [
  { label: "React", x: -30, y: -14, z: -400, tone: "solid" },
  { label: "Next.js", x: 26, y: 16, z: -900, tone: "glow" },
  { label: "Node.js", x: -22, y: 22, z: -1400, tone: "outline" },
  { label: "TypeScript", x: 30, y: -20, z: -1900, tone: "solid" },
  { label: "AI", x: -6, y: -26, z: -2400, tone: "glow" },
  { label: "Ubuntu", x: -32, y: 6, z: -2900, tone: "outline" },
  { label: "Nginx", x: 24, y: 2, z: -3400, tone: "solid" },
  { label: "VPS", x: 4, y: 26, z: -3900, tone: "outline" },
  { label: "Tailwind", x: -26, y: -24, z: -4400, tone: "glow" },
  { label: "Git", x: 28, y: 22, z: -4900, tone: "solid" },
];

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE.url}/#person`,
  name: SITE.name,
  alternateName: ["XuanNha.Dev", "Xnha.Dev", "Huynh Xuan Nha"],
  url: SITE.url,
  image: `${SITE.url}/media/portrait-800.webp`,
  email: `mailto:${SITE.email}`,
  jobTitle: "Nhà phát triển web — Sinh viên Kỹ thuật phần mềm",
  description: SITE.description,
  knowsAbout: ["React", "Next.js", "Node.js", "TypeScript", "AI coding", "Ubuntu", "Nginx", "VPS"],
  alumniOf: { "@type": "CollegeOrUniversity", name: SITE.university, url: SITE.universityUrl },
  affiliation: { "@type": "CollegeOrUniversity", name: SITE.university, url: SITE.universityUrl },
  sameAs: [SITE.github, SITE.blog],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // JSON-LD là khối dữ liệu, không thực thi — không bị CSP script-src chặn.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <a href="#main" className="skip-link">
        Bỏ qua tới nội dung
      </a>

      <header className="site-header">
        <Link href="/" className="brand" aria-label="Xnha.Dev — trang chủ">
          Xnha<span>.Dev</span>
        </Link>
        <a href="#lien-he" className="header-link">
          Liên hệ
        </a>
      </header>

      <main id="main" tabIndex={-1}>
        {/* 1 — HERO */}
        <section className="hero" aria-labelledby="hero-title" data-hero>
          <div className="hero-fallback" aria-hidden="true" />
          <HeroShader />
          <div className="hero-veil" aria-hidden="true" />
          <div className="hero-inner" data-hero-inner>
            <div className="hero-meta">
              <p className="hero-tagline">Code thành trải nghiệm.</p>
              <p className="hero-role">
                Kỹ thuật phần mềm
                <span aria-hidden="true"> · </span>
                <span className="hero-role-uni">ĐH Thủ Dầu Một</span>
              </p>
            </div>
            <h1 id="hero-title" className="hero-name">
              <span className="sr-only">{SITE.name}</span>
              <span aria-hidden="true" className="hero-name-visual">
                {NAME_WORDS.map((word, wi) => (
                  <span className="hero-word" key={word}>
                    {Array.from(word.normalize("NFC")).map((ch, ci) => (
                      <span className={`char c${NAME_WORDS.slice(0, wi).join("").length + ci}`} key={ci}>
                        {ch}
                      </span>
                    ))}
                  </span>
                ))}
              </span>
            </h1>
          </div>
          <div className="scroll-cue" aria-hidden="true">
            <span />
          </div>
        </section>

        {/* 2 — PARTICLE MORPH */}
        <section className="morph" aria-labelledby="morph-title" data-morph>
          <h2 id="morph-title" className="sr-only">
            Từ ý tưởng, qua code, thành sản phẩm
          </h2>
          <div className="morph-sticky">
            <div className="morph-static" aria-hidden="true">
              <picture>
                <source type="image/avif" srcSet="/media/portrait-480.avif 480w, /media/portrait-800.avif 800w" sizes="(max-width: 768px) 80vw, 40vw" />
                <img
                  src="/media/portrait-800.webp"
                  srcSet="/media/portrait-480.webp 480w, /media/portrait-800.webp 800w"
                  sizes="(max-width: 768px) 80vw, 40vw"
                  width={800}
                  height={1067}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </div>
            <ParticleStage />
            <div className="morph-words">
              {WORDS.map((w, i) => (
                <p className={`morph-word w${i}`} data-word={i} key={w}>
                  {w}
                </p>
              ))}
            </div>
            <ol className="morph-steps" aria-hidden="true">
              {WORDS.map((w, i) => (
                <li key={w} data-step={i}>
                  <span />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 3 — KỸ NĂNG */}
        <section className="tunnel" aria-labelledby="skills-title" data-tunnel>
          <div className="tunnel-sticky">
            <div className="tunnel-glow" aria-hidden="true" />
            <h2 id="skills-title" className="tunnel-title">
              Bộ công cụ
            </h2>
            <ul className="tunnel-list">
              {SKILLS.map((s, i) => (
                <li
                  key={s.label}
                  className={`tunnel-item t-${s.tone} s${i}`}
                  data-x={s.x}
                  data-y={s.y}
                  data-z={s.z}
                >
                  {s.label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4 — OUTRO */}
        <section id="lien-he" className="outro" aria-labelledby="outro-title" data-outro>
          <div className="outro-aura" aria-hidden="true" />
          <h2 id="outro-title" className="outro-title">
            <span className="outro-line">Cùng tạo</span>{" "}
            <span className="outro-line">điều mới.</span>
          </h2>
          <ul className="outro-links">
            <li>
              <a className="pill" href={`mailto:${SITE.email}`}>
                <MailIcon />
                <span>Email</span>
              </a>
            </li>
            <li>
              <a className="pill" href={SITE.github} target="_blank" rel="noopener noreferrer">
                <GitHubIcon />
                <span>GitHub</span>
                <ArrowUpRightIcon className="pill-arrow" />
                <span className="sr-only"> (mở tab mới)</span>
              </a>
            </li>
            <li>
              <a className="pill" href={SITE.blog} target="_blank" rel="noopener noreferrer">
                <PenIcon />
                <span>Blog</span>
                <ArrowUpRightIcon className="pill-arrow" />
                <span className="sr-only"> (mở tab mới)</span>
              </a>
            </li>
          </ul>
        </section>
      </main>

      <footer className="site-footer">
        <p>© 2026 XuanNha.Dev</p>
        <p className="footer-mail">
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      </footer>

      <Experience />
    </>
  );
}
