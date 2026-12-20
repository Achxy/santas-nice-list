export default function PaperFlow({ id }) {
  const { src, alt, width, height } = __PAPER_FLOWS__[id];
  return (
    <img
      className="paper-flow"
      src={src}
      loading="lazy"
      alt={alt}
      width={width}
      height={height}
    />
  );
}
