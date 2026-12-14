import { useState } from "react";
import Lightbox from "./Lightbox";
import { roomImages } from "./media";
import { useLang } from "../i18n/LanguageContext";

// თუ ნომერს საკუთარი ფოტოები არ აქვს, დიზაინის ფოტოები ჩანს
const FALLBACK = ["/assets/room-family.jpg", "/assets/room-double.jpg", "/assets/room-balcony.jpg"];

export default function RoomPhotos({ room }) {
  const { t } = useLang();
  const alt = t("room.roomAlt", { number: room.number });
  const own = roomImages(room);
  const images = (own.length > 0 ? own : FALLBACK.map((src) => ({ src }))).map((img) => ({ ...img, alt }));
  const [open, setOpen] = useState(null);

  // ბადე 5 უჯრისთვისაა; ნაკლები ფოტოს შემთხვევაში ფოტოები მეორდება
  const tiles = Array.from({ length: 5 }, (_, i) => i % images.length);

  return (
    <>
      <section className="gallery" aria-label={t("photos.gallery")}>
        {tiles.map((index, i) => (
          <button key={i} type="button" aria-label={t("photos.enlarge")} onClick={() => setOpen(index)}>
            <img src={images[index].src} alt={images[index].alt} />
            {i === 4 && <span className="more">{t("photos.all")}</span>}
          </button>
        ))}
      </section>
      {open !== null && <Lightbox className="lightbox" images={images} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
