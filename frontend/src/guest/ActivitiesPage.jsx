import { useState } from "react";
import { ACTIVITIES } from "./content";
import Lightbox from "./Lightbox";
import { activityImages } from "./media";

export default function ActivitiesPage() {
  const [viewer, setViewer] = useState(null); // { images, index } ან null

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">— HOTEL SURAMI FOREST —</div>
          <h1>აქტივობები</h1>
          <p>დასვენების მრავალფეროვანი შესაძლებლობები ჩვენს სტუმრებს.</p>
        </div>
      </section>

      {ACTIVITIES.map((a, i) => {
        const images = activityImages(a.slug);
        const photo = images.length > 0 && (
          <button type="button" className="photo-card" onClick={() => setViewer({ images, index: 0 })}>
            <img src={images[0].src} alt={a.title} loading="lazy" decoding="async" />
            {images.length > 1 && <span>+{images.length - 1} ფოტო ↗</span>}
          </button>
        );
        return (
          <section className="inner-section" key={a.slug} style={i ? { paddingTop: 0 } : undefined}>
            <div className="wrap two-col">
              {i % 2 === 1 && photo}
              <div>
                <h2>{a.title}</h2>
                <p className="lead">{a.text}</p>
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
