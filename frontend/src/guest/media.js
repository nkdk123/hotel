// Vite ფოლდერებიდან ყველა ფოტოს პოულობს (ახალი ფოტო = ფაილის ჩაგდება ფოლდერში)
const files = import.meta.glob(["../assets/gallery/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}", "../assets/activities/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}"], { eager: true, query: "?url", import: "default" });

export const CATEGORY_LABELS = {
  rooms: "ნომრები",
  dining: "სასადილო",
  activities: "აქტივობები",
  other: "სხვა",
};
export const categoryLabel = (c) => CATEGORY_LABELS[c] || c;

const ALL_IMAGES = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([path, src]) => {
    const parts = path.replace("../assets/", "").split("/"); // ["gallery","rooms","a1-01.jpg"]
    return {
      src,
      root: parts[0],
      folder: parts.length > 2 ? parts[1] : "",
      file: parts[parts.length - 1],
    };
  });

// გალერეის ყველა ფოტო
export const GALLERY_IMAGES = ALL_IMAGES.map((img) => {
  const category = img.root === "activities" ? "activities" : img.folder || "other";
  return { src: img.src, category, alt: categoryLabel(category) };
});

// ერთი აქტივობის ფოტოები
export const activityImages = (slug) =>
  ALL_IMAGES.filter((img) => img.root === "activities" && img.folder === slug).map((img) => ({
    src: img.src,
    alt: slug,
  }));

// ნომრის ფოტოები: სართულის მიხედვით, ფაილის სახელი იწყება "<კორპუსი><სართული>-"-ით (მაგ. a1-01.jpg)
export const roomImages = (room) => {
  const prefix = `${String(room.block || "").toLowerCase()}${room.floor}-`;
  return ALL_IMAGES.filter((img) => img.root === "gallery" && img.folder === "rooms" && img.file.toLowerCase().startsWith(prefix)).map((img) => ({ src: img.src, alt: `ნომერი ${room.number}` }));
};
