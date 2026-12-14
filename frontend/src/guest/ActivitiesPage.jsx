import { useState } from "react";
import { ACTIVITIES } from "./content";
import Lightbox from "./Lightbox";
import { activityImages } from "./media";
import { useLang } from "../i18n/LanguageContext";

export default function ActivitiesPage() {
  const { t } = useLang();
  const [viewer, setViewer] = useState(null); // { images, index } ან null

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>{t("activities.title")}</h1>
          <p>{t("activities.sub")}</p>
        </div>
      </section>

      {ACTIVITIES.map((a, i) => {
        const title = t(`activity.${a.slug}.title`);
        const images = activityImages(a.slug).map((img) => ({ ...img, alt: title }));
        const photo = images.length > 0 && (
          <button type="button" className="photo-card" onClick={() => setViewer({ images, index: 0 })}>
            <img src={images[0].src} alt={title} loading="lazy" decoding="async" />
            {images.length > 1 && <span>{t("plural.photo", { n: images.length - 1 })} ↗</span>}
          </button>
        );
        return (
          <section className="inner-section" key={a.slug} style={i ? { paddingTop: 0 } : undefined}>
            <div className="wrap two-col">
              {i % 2 === 1 && photo}
              <div>
                <h2>{title}</h2>
                <p className="lead">{t(`activity.${a.slug}.text`)}</p>
                {a.details.length > 0 && (
                  <div className="chips">
                    {a.details.map((d) => (
                      <span className="chip" key={d}>
                        {d}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {i % 2 === 0 && photo}
            </div>
          </section>
        );
      })}

      {viewer && <Lightbox images={viewer.images} index={viewer.index} onChange={(index) => setViewer((v) => ({ ...v, index }))} onClose={() => setViewer(null)} />}
    </>
  );
}
