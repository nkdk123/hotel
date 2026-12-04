import { useState } from "react";
import Lightbox from "./Lightbox";
import { roomImages } from "./media";

// თუ ნომერს საკუთარი ფოტოები არ აქვს, დიზაინის ფოტოები ჩანს
const FALLBACK = ["/assets/room-family.jpg", "/assets/room-double.jpg", "/assets/room-balcony.jpg"];

export default function RoomPhotos({ room }) {
  const own = roomImages(room);
  const images = own.length > 0 ? own : FALLBACK.map((src) => ({ src, alt: `ნომერი ${room.number}` }));
  const [open, setOpen] = useState(null);

  // ბადე 5 უჯრისთვისაა; ნაკლები ფოტოს შემთხვევაში ფოტოები მეორდება
  const tiles = Array.from({ length: 5 }, (_, i) => i % images.length);

  return (
    <>
      <section className="gallery" aria-label="ნომრის ფოტოგალერეა">
        {tiles.map((index, i) => (
          <button key={i} type="button" aria-label="ფოტოს გადიდება" onClick={() => setOpen(index)}>
            <img src={images[index].src} alt={images[index].alt} />
            {i === 4 && <span className="more">ყველა ფოტო ↗</span>}
          </button>
        ))}
      </section>
      {open !== null && <Lightbox className="lightbox" images={images} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
