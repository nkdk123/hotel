import { useSearchParams } from "react-router-dom";
import { nightsBetween } from "./dates";
import RoomResults from "./RoomResults";
import SearchForm from "./SearchForm";

export default function SearchPage() {
  const [params] = useSearchParams();
  const searched = params.has("check_in") && params.has("check_out");

  const checkIn = params.get("check_in") || "";
  const checkOut = params.get("check_out") || "";
  const adults = Number(params.get("adults") || 1);
  const kids = Number(params.get("children") || 0);
  const nights = searched ? nightsBetween(checkIn, checkOut) : 0;

  return (
    <>
      <section className="g-band">
        <div className="g-container">
          {/* key: URL რომ შეიცვლება (მაგ. მენიუდან "ოთახები"), ფორმაც ხელახლა ივსება URL-იდან */}
          <SearchForm
            key={params.toString()}
            flat
            initial={{
              checkIn,
              checkOut,
              adults: params.get("adults") || "",
              children: params.get("children") || "",
            }}
          />
        </div>
      </section>

      <section className="g-container g-page">
        <h1>თავისუფალი ნომრები</h1>
        {searched && nights > 0 ? (
          <p className="g-muted">
            {checkIn} → {checkOut} · {nights} ღამე · {adults + kids} სტუმარი
          </p>
        ) : (
          <p className="g-muted">აირჩიეთ თარიღები და სტუმრების რაოდენობა, რომ ნახოთ ზუსტი ხელმისაწვდომობა და ფასი.</p>
        )}

        <RoomResults search={searched ? { checkIn, checkOut, adults, kids } : null} />
      </section>
    </>
  );
}
