import { useLayoutEffect, useRef, useState } from "react";
import { previewLines } from "./lean-preview.js";

// Only the scaffold types itself. Any real input finishes the animation in
// the same frame and moves the caret to the exact edited character.
function useScaffold(lines, instant) {
  const shown = useRef(new Set());
  const [position, setPosition] = useState(null);
  const keys = JSON.stringify(lines.map(({ id }) => id));
  useLayoutEffect(() => {
    const ids = JSON.parse(keys);
    const fresh = ids.filter((id) => !shown.current.has(id));
    shown.current = new Set(ids);
    if (instant || !fresh.length) {
      setPosition(null);
      return;
    }
    const start = performance.now();
    const duration = Math.min(780, fresh.length * 220);
    const pending = new Set(fresh);
    let frame;
    function type(now) {
      const progress = Math.max(0, now - start) / duration;
      if (progress >= 1) return setPosition(null);
      const cursor = progress * fresh.length;
      setPosition({
        id: fresh[Math.floor(cursor)],
        fraction: cursor % 1,
        pending,
      });
      frame = requestAnimationFrame(type);
    }
    type(start);
    return () => cancelAnimationFrame(frame);
  }, [keys, instant]);
  return instant ? null : position;
}

// The preview emits a small fixed subset of Lean. React renders the tokens as
// text so edits never wait for a grammar download or HTML conversion.
function tokens(text, cursor, caret) {
  let offset = cursor;
  return text
    .split(
      /("(?:\\.|[^"\\])*"?|--.*|#eval|#check|∃|:=|\b(?:import|def|abbrev|Nat|String|List|Bool|true|false|Fin|Prop|Santa[.\w]*|\d+)\b)/g,
    )
    .map((token, i) => {
      let content = token;
      if (offset >= 0 && offset <= token.length) {
        content = (
          <>
            {token.slice(0, offset)}
            <i ref={caret} aria-hidden />
            {token.slice(offset)}
          </>
        );
        offset = -1;
      } else offset -= token.length;
      if (!(i % 2)) return <span key={i}>{content}</span>;
      const type = token.startsWith('"')
        ? "string"
        : token.startsWith("--")
          ? "comment"
          : /^[A-Z]/.test(token)
            ? "type"
            : /^\d/.test(token)
              ? "number"
              : "keyword";
      return (
        <span key={i} className={"lean-" + type}>
          {content}
        </span>
      );
    });
}

export default function LeanPreview({ scene, reduced, ...data }) {
  const { step, edit, stuck } = data;
  const lines = previewLines(data);
  const position = useScaffold(lines, reduced || edit.instant);
  const active = position?.id || edit.field;
  const index = lines.findIndex((line) => line.id === active);
  const selected = index < 0 ? lines.length - 1 : index;
  const editor = useRef(null);
  const caret = useRef(null);
  useLayoutEffect(() => {
    const panel = editor.current;
    if (!caret.current) return;
    const top = caret.current.offsetTop;
    if (
      top < panel.scrollTop + 4 ||
      top + 24 > panel.scrollTop + panel.clientHeight
    )
      panel.scrollTop = Math.max(0, top - panel.clientHeight / 2);
  });
  const hint = [
    "Your list will take shape here as you type.",
    data.judge
      ? "Names and wishes follow the same order. Lean counts from zero."
      : "Lean counts from zero. Email addresses stay out of this preview.",
    stuck
      ? "There aren’t enough recipients for these givers."
      : "Each pair blocks one giver from drawing one recipient.",
    "The budget and date don’t affect the draw.",
    "Lean checks the assignments when you run the draw.",
  ][step];
  return (
    <section className="gift-prop" aria-label="Live Lean proposition">
      <div className="gift-prop-head">
        <img
          src="/assets/pixel/aws/lean.svg"
          alt="Lean"
          width="54"
          height="19"
        />
        <strong>Draw.lean</strong>
        {scene}
        <span>Real time</span>
      </div>
      <pre
        className="lean-editor"
        ref={editor}
        tabIndex={0}
        aria-label="Lean source preview"
      >
        <code>
          {lines.length === 0 && (
            <span className="lean-row current">
              <i ref={caret} aria-hidden />
            </span>
          )}
          {lines.map(({ id, text, cursor }, i) => {
            if (i > selected && position?.pending.has(id)) return null;
            const current = i === selected;
            const cut = !current
              ? text.length
              : position
                ? Math.floor(position.fraction * text.length)
                : cursor;
            return (
              <span
                key={id}
                className={current ? "lean-row current" : "lean-row"}
              >
                {tokens(
                  position ? text.slice(0, cut) : text,
                  current ? cut : -1,
                  caret,
                )}
                {i < lines.length - 1 && "\n"}
              </span>
            );
          })}
        </code>
      </pre>
      <div className="gift-prop-note">{hint}</div>
    </section>
  );
}
