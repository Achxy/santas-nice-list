import { E } from "./Widgets.jsx";
import "./preview-decor.css";

export default function PreviewDecor() {
  return (
    <div className="preview-decor" aria-hidden="true">
      {["snowflake", "bell", "sparkles", "christmas_tree", "wrapped_gift"].map((asset) => (
        <img key={asset} className={`ornament-${asset}`} src={E(asset)} alt="" loading="lazy" />
      ))}
    </div>
  );
}
