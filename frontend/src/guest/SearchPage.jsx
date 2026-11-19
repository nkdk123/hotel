import { useSearchParams } from "react-router-dom";

export default function SearchPage() {
  const [params] = useSearchParams();
  return (
    <section className="g-container g-page">
      <h1>ოთახების ძებნა</h1>
      <p>
        {params.get("check_in")} → {params.get("check_out")}
      </p>
      <p>
        ზრდასრული: {params.get("adults")} · ბავშვი: {params.get("children")}
      </p>
      <p className="g-muted">შედეგები მომდევნო ნაბიჯზე დაემატება.</p>
    </section>
  );
}
