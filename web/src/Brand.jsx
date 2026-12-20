export function Logo({ size = 32 }) {
  return (
    <img
      width={size}
      height={size}
      alt=""
      className="logo-mark"
      src="/assets/pixel/sorted-gift.svg"
    />
  );
}
export function Brand({ href = "#" }) {
  return (
    <a className="brand" href={href}>
      <Logo />
      <span className="wordmark-sm">
        Sorted<i>.</i>
      </span>
    </a>
  );
}
