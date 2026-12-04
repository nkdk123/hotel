// დიზაინის ხაზოვანი იკონები (surami.pages.dev)
const PATHS = {
  bed: (
    <>
      <rect x="3" y="10" width="18" height="8" rx="2" />
      <path d="M3 18v3m18-3v3M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M5 8h14" />
    </>
  ),
  trees: <path d="m6 3-4 7h3l-4 6h10l-4-6h3L6 3Zm0 13v5m12-18-4 7h3l-4 6h10l-4-6h3l-4-7Zm0 13v5" />,
  flame: (
    <>
      <path d="M12 22c4.4 0 7-3.2 7-7 0-3.2-2-5.4-3-6-1 3-2.3 3.6-3 4-1-4-1-7-3-10C8 7 5 9 5 15c0 3.8 2.6 7 7 7Z" />
      <path d="M12 22c2 0 3-1.6 3-3.5 0-1.4-.9-2.3-2-3.5-.2 1.7-1 2.3-2 3-.3-1-.5-1.7-.5-2.5-1.2 1-1.5 2-1.5 3 0 1.9 1 3.5 3 3.5Z" />
    </>
  ),
  mountain: <path d="m2 20 7-13 4 7 3-5 6 11H2Zm7-13 2 4" />,
  parking: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4m10-4v4M3 10h18m-14 4h2m4 0h2m-8 4h2" />
    </>
  ),
};

export default function SfIcon({ name }) {
  return (
    <svg className="sf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
