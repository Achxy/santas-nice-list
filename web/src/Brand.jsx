// Original Sorted mark: a wrapped gift whose ribbon swoops into an orange curve, a nod to building on AWS.
// (Not the AWS logo, which may not be altered or combined; see the README.)
export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="logo-mark">
      <rect x="8" y="24" width="48" height="34" rx="7" fill="#b3261e" />
      <rect x="5" y="16" width="54" height="12" rx="5" fill="#8e1c16" />
      <rect x="28" y="16" width="8" height="42" fill="#f1d27a" />
      <path d="M32 16c-6-9-17-9-17-3 0 5 9 5 17 3z" fill="#f1d27a" />
      <path d="M32 16c6-9 17-9 17-3 0 5-9 5-17 3z" fill="#e2b54a" />
      <path d="M14 41c9 8 27 8 37 0" fill="none" stroke="#ff9900" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M51 41c1.6 2.2 1.4 4.4-.6 5.6" fill="none" stroke="#ff9900" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}
export function Brand({ href = "#" }) {
  return <a className="brand" href={href}><Logo size={34} /><span className="wordmark-sm">Sorted<i>.</i></span></a>;
}
