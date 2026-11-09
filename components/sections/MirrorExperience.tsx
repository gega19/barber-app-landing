"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import LiquidReveal from "@/components/motion/LiquidReveal";
import PointerSpotlight from "@/components/motion/PointerSpotlight";
import Link from "next/link";
import { analytics } from "@/lib/analytics";
import { ArrowDown, ArrowUpRight } from "lucide-react";

const chapters = [
  {
    title: "Encuentra tu estilo.",
    text: "Explora trabajos, conoce a los profesionales y encuentra ese corte que se siente tuyo.",
    image: "home.jpeg",
    label: "01 / Descubre",
  },
  {
    title: "Conoce a quien lo crea.",
    text: "Revisa su portafolio, los servicios y sus precios antes de elegir con quién reservar.",
    image: "profile-barber.jpeg",
    label: "02 / Conecta",
  },
  {
    title: "Hazle espacio en tu día.",
    text: "Elige servicio y horario, selecciona cómo pagar y revisa los detalles antes de confirmar tu cita.",
    image: "create-citas.jpeg",
    label: "03 / Reserva",
  },
];

export default function MirrorExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const cinema = useRef<HTMLElement>(null);
  useEffect(() => {
    const container = root.current;
    const scene = cinema.current;
    if (!container || !scene) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const manifesto = container.querySelector<HTMLElement>(".mirror-manifesto");
    const paint = () => {
      frame = 0;
      if (reduced.matches) {
        scene.style.setProperty("--journey", "0");
        return;
      }
      const rect = scene.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, -rect.top / Math.max(1, rect.height - window.innerHeight)),
      );
      scene.style.setProperty("--journey", String(progress));
      const phase = Math.min(2, Math.floor(progress * 3));
      if (scene.dataset.phase !== String(phase))
        scene.dataset.phase = String(phase);
      if (manifesto) {
        const position = manifesto.getBoundingClientRect();
        const reveal = Math.max(
          0,
          Math.min(
            1,
            (window.innerHeight * 0.85 - position.top) /
              (window.innerHeight * 0.65),
          ),
        );
        manifesto.style.setProperty("--reading", `${reveal * 100}%`);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.12 },
    );
    node
      .querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={root} className="mirror-experience">
      <section
        ref={cinema}
        className="bartop-cinema"
        data-phase="0"
        aria-label="El ritual Bartop"
      >
        <div className="cinema-sticky">
          <div className="cinema-image cinema-image-one">
            <Image
              src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1"
              alt=""
              fill
              priority
              sizes="100vw"
              quality={80}
            />
          </div>
          <div className="cinema-image cinema-image-two">
            <Image
              src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70"
              alt=""
              fill
              sizes="100vw"
              quality={80}
            />
          </div>
          <div className="cinema-vignette" />
          <div className="cinema-mirror-line" aria-hidden="true" />
          <div className="cinema-topline">
            <span>BARTOP / EL RITUAL</span>
            <span>HECHO A TU MEDIDA</span>
          </div>
          <div className="cinema-type" aria-hidden="true">
            bartop<span>®</span>
          </div>
          <div className="cinema-captions">
            <div className="cinema-caption cinema-caption-one">
              <span>01 — TU ESTILO EMPIEZA AQUÍ</span>
              <h1>
                No es cualquier corte.
                <br />
                <em>Es el tuyo.</em>
              </h1>
              <p>Descubre barberos, explora su trabajo y reserva tu momento.</p>
              <Link
                href="#professionals"
                onClick={() =>
                  analytics.trackClick("landing_find_barber", {
                    section: "cinema",
                  })
                }
              >
                Encuentra tu barbero <ArrowUpRight size={20} />
              </Link>
            </div>
            <div className="cinema-caption cinema-caption-two">
              <span>02 — EL OFICIO</span>
              <h2>
                La diferencia está
                <br />
                <em>en las manos.</em>
              </h2>
              <p>Conoce el trabajo antes de elegir la silla.</p>
            </div>
            <div className="cinema-caption cinema-caption-three">
              <span>03 — TU MOMENTO</span>
              <h2>
                El siguiente paso.
                <br />
                <em>Hazlo tuyo.</em>
              </h2>
              <Link
                href="#professionals"
                onClick={() =>
                  analytics.trackClick("landing_find_barber", {
                    section: "cinema",
                  })
                }
              >
                Encuentra tu barbero <ArrowUpRight size={20} />
              </Link>
            </div>
          </div>
          <div className="cinema-bottom">
            <span className="cinema-scroll-cue">
              SCROLL PARA DESCUBRIR <ArrowDown size={13} />
            </span>
            <div className="cinema-progress">
              <i />
            </div>
            <nav
              className="cinema-scene-nav"
              aria-label="Escenas de la portada"
            >
              {["Estilo", "Oficio", "Tu momento"].map((label, index) => (
                <button
                  key={label}
                  aria-label={`Ver escena ${index + 1}: ${label}`}
                  onClick={() => {
                    const scene = cinema.current;
                    if (!scene) return;
                    if (
                      window.matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                    ) {
                      scene
                        .querySelectorAll(".cinema-caption")
                        [index]?.scrollIntoView({ block: "center" });
                      return;
                    }
                    analytics.trackEvent(
                      "landing_scene_selected",
                      "engagement",
                      { scene: index + 1 },
                    );
                    const distance = scene.offsetHeight - window.innerHeight;
                    window.scrollTo({
                      top:
                        window.scrollY +
                        scene.getBoundingClientRect().top +
                        distance * (index === 0 ? 0 : (index + 0.3) / 3),
                      behavior: "smooth",
                    });
                  }}
                >
                  {String(index + 1).padStart(2, "0")}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </section>
      <section id="how-it-works" className="mirror-story spotlight-section">
        <PointerSpotlight image="https://images.unsplash.com/photo-1585747860715-2ba37e788b70" />
        <div className="mirror-story-heading" data-reveal>
          <p className="mirror-eyebrow">DE LA INSPIRACIÓN A LA SILLA</p>
          <h2>
            Tu próximo corte.
            <br />
            <em>Todo empieza contigo.</em>
          </h2>
        </div>
        <div className="mirror-story-grid">
          <div
            className="mirror-chapters"
            role="tablist"
            aria-orientation="vertical"
            aria-label="Cómo funciona Bartop"
          >
            {chapters.map((item, index) => (
              <button
                key={item.label}
                id={`chapter-${index}`}
                role="tab"
                aria-selected={chapter === index}
                aria-controls="mirror-preview"
                tabIndex={chapter === index ? 0 : -1}
                onKeyDown={(event) => {
                  if (
                    event.key === "ArrowDown" ||
                    event.key === "ArrowRight" ||
                    event.key === "ArrowUp" ||
                    event.key === "ArrowLeft"
                  ) {
                    event.preventDefault();
                    const next =
                      (index +
                        (event.key === "ArrowDown" || event.key === "ArrowRight"
                          ? 1
                          : 2)) %
                      3;
                    setChapter(next);
                    document.getElementById(`chapter-${next}`)?.focus();
                  }
                }}
                onClick={() => setChapter(index)}
                className={chapter === index ? "active" : ""}
              >
                <span>{item.label}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <ArrowUpRight className="chapter-arrow" size={22} />
              </button>
            ))}
            <Link href="#professionals" className="mirror-text-link">
              Encontrar mi próximo barbero <ArrowUpRight size={18} />
            </Link>
          </div>
          <div
            id="mirror-preview"
            role="tabpanel"
            aria-labelledby={`chapter-${chapter}`}
            className="mirror-app-stage"
          >
            <span className="mirror-preview-heading">BARTOP EN TUS MANOS</span>
            <div className="mirror-phone">
              <LiquidReveal key={chapter}>
                <Image
                  src={`/images/screenshots/${chapters[chapter].image}`}
                  alt={`Pantalla de Bartop: ${chapters[chapter].title}`}
                  width={390}
                  height={844}
                  sizes="280px"
                  className="mirror-screen"
                />
              </LiquidReveal>
            </div>

            <p className="mirror-preview-label">
              UN VISTAZO A LA APP · {String(chapter + 1).padStart(2, "0")} / 03
            </p>
          </div>
        </div>
      </section>
      <section className="mirror-manifesto" data-reveal>
        <div className="mirror-craft-photo">
          <LiquidReveal trigger="scroll">
            <Image
              src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1"
              alt="Interior de una barbería"
              fill
              sizes="(max-width: 760px) 100vw, 50vw"
              quality={80}
            />
          </LiquidReveal>
        </div>
        <div className="mirror-manifesto-copy">
          <p className="mirror-eyebrow">EN LA APP · TU PRÓXIMA VISITA</p>
          <h2>
            Tu estilo.
            <br />
            También la
            <br />
            <em>próxima vez.</em>
          </h2>
          <p>
            En la app, guarda tus preferencias de corte y una foto de referencia
            con cada barbero. Revísalas al preparar tu próxima visita.
          </p>
          <p>
            Cuando quieras volver, repite tu última visita completada y elige un
            nuevo horario. También puedes activar un recordatorio después de una
            visita completada.
          </p>
          <Link
            href="/download"
            className="mirror-text-link"
            onClick={() =>
              analytics.trackClick("landing_download_intent", {
                section: "return_visit",
              })
            }
          >
            Lleva tu estilo a la app <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
