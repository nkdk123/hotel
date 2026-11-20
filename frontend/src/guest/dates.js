// ადგილობრივი თარიღი YYYY-MM-DD ფორმატში (toISOString UTC-ს იყენებს და დღეს შეიძლება შეეშალოს)
export const localISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const shiftISO = (iso, days) => {
  const [y, m, d] = iso.split("-").map(Number);
  return localISO(new Date(y, m - 1, d + days));
};

export const addDays = (n) => shiftISO(localISO(new Date()), n);
export const nightsBetween = (from, to) => {
  const [y1, m1, d1] = from.split("-").map(Number);
  const [y2, m2, d2] = to.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
};
