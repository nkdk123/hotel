import { BedDouble, Car, Leaf, Mountain, Trees } from "lucide-react";
import { BRAND } from "./brand";
import RoomResults from "./RoomResults";
import SearchForm from "./SearchForm";

const FEATURES = [
  { icon: BedDouble, text: "კომფორტული ოთახები" },
  { icon: Trees, text: "ბუნებრივი გარემო" },
  { icon: Leaf, text: "სუფთა ჰაერი" },
  { icon: Mountain, text: "აქტიური დასვენება" },
  { icon: Car, text: "უსაფრთხო პარკინგი" },
];

export default function HomePage() {
  return (
    <>
      <section className="g-hero">
        <div className="g-container">
          <p className="g-eyebrow">— {BRAND.eyebrow} —</p>
          <h1>{BRAND.heroTitle}</h1>
          <p className="g-lead">{BRAND.heroText}</p>
        </div>
      </section>

      <section className="g-strip">
        <div className="g-container">
          <SearchForm />
          <ul className="g-features">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text}>
                <Icon size={26} strokeWidth={1.6} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="rooms" className="g-container g-page">
        <h2 className="g-section-title">თავისუფალი ნომრები</h2>
        <p className="g-muted">აირჩიეთ თარიღები და სტუმრების რაოდენობა ზემოთ, რომ ნახოთ ზუსტი ხელმისაწვდომობა და ფასი.</p>
        <RoomResults search={null} />
      </section>
    </>
  );
}
