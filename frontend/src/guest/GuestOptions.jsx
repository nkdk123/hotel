// <select>-ის არჩევანი: ზრდასრულები 1-6, ბავშვები 0-6
export default function GuestOptions({ children_ = false }) {
  const values = children_ ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6];
  return values.map((n) => (
    <option key={n} value={n}>
      {children_ ? (n === 0 ? "ბავშვების გარეშე" : `${n} ბავშვი`) : `${n} ზრდასრული`}
    </option>
  ));
}
