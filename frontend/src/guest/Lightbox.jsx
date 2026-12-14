import { useEffect } from "react";
import { useLang } from "../i18n/LanguageContext";

// images: [{src, alt}], index: რომელი ფოტო ჩანს, onChange(newIndex), onClose()
export default function Lightbox({ images, index, onChange, onClose, className = "viewer" }) {
  const { t } = useLang();
  const count = images.length;
  const prev = (index - 1 + count) % count;
  const next = (index + 1) % count;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onChange(prev);
      if (e.key === "ArrowRight") onChange(next);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden"; // ფონი არ გადაიხვევა
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [prev, next, onChange, onClose]);

  const stop = (handler) => (e) => {
    e.stopPropagation(); // ღილაკზე დაჭერა ფონის "დახურვას" არ ააქტიურებს
    handler();
  };

  return (
    <div className={`${className} open`} onClick={onClose} role="dialog" aria-modal="true">
      <button className="x" onClick={stop(onClose)} aria-label={t("lightbox.close")}>
        ×
      </button>
      {count > 1 && (
        <button className="prev" onClick={stop(() => onChange(prev))} aria-label={t("lightbox.prev")}>
          ‹
        </button>
      )}
      <img src={images[index].src} alt={images[index].alt} onClick={(e) => e.stopPropagation()} />
      {count > 1 && (
        <button className="next" onClick={stop(() => onChange(next))} aria-label={t("lightbox.next")}>
          ›
        </button>
      )}
    </div>
  );
}
