import { useSearchParams } from "react-router-dom";
import { nightsBetween } from "./dates";
import RoomResults from "./RoomResults";
import SearchForm from "./SearchForm";
import { useLang } from "../i18n/LanguageContext";

export default function SearchPage() {
  const [params] = useSearchParams();
  const { t } = useLang();
  const searched = params.has("check_in") && params.has("check_out");

  const checkIn = params.get("check_in") || "";
  const checkOut = params.get("check_out") || "";
  const adults = Number(params.get("adults") || 1);
  const kids = Number(params.get("children") || 0);
  const nights = searched ? nightsBetween(checkIn, checkOut) : 0;

  return (
    <>
      <section className="search-band">
        <div className="wrap">
          {/* key: URL რომ შეიცვლება (მაგ. მენიუდან "ოთახები"), ფორმაც ხელახლა ივსება URL-იდან */}
          <SearchForm key={params.toString()} initial={{ checkIn, checkOut, adults: params.get("adults"), children: params.get("children") }} />
        </div>
      </section>

      <section className="rooms">
        <div className="wrap">
          <div className="section-heading">
            <h2>▤ &nbsp; {t("search.availableRooms")}</h2>
          </div>
          <p className="state">
            {searched && nights > 0
              ? t("search.summary", { checkIn, checkOut, nights: t("plural.night", { n: nights }), guests: t("plural.guest", { n: adults + kids }) })
              : t("search.prompt")}
          </p>
          <RoomResults search={searched ? { checkIn, checkOut, adults, kids } : null} />
        </div>
      </section>
    </>
  );
}
