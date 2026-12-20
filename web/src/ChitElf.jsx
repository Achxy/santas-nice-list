import { useId } from "react";
import "./chits.css";

// Each tab has its own copy of the guide, even when the tab panels are hidden.
function Elf({ mood }) {
  const id = useId();
  const paint = name => `url(#${id}-${name})`;
  const oops = mood === "oops";
  const happy = mood === "happy";
  return (
    <svg className="chit-elf" viewBox="0 0 216 208" aria-hidden="true">
      <defs>
        {[
          ["face", "#ffe4b7", "#f79768"],
          ["hat", "#54b183", "#075341"],
          ["red", "#fc694d", "#bb1e32"],
          ["bell", "#fff4ac", "#ef9417"],
          ["hair", "#cb6533", "#80331f"],
          ["glove", "#fffef9", "#efdabe"],
        ].map(([name, light, dark]) => (
          <radialGradient id={`${id}-${name}`} key={name} cx=".38" cy=".3" r=".78">
            <stop stopColor={light} /><stop offset="1" stopColor={dark} />
          </radialGradient>
        ))}
      </defs>
      <ellipse cx="119" cy="196" rx="76" ry="7" fill="#6f472f" opacity=".13" />
      <path fill={paint("hat")} d="M62 180Q76 141 119 142Q169 141 182 187Q169 200 117 198Q74 198 62 190Z" />
      <path fill={paint("red")} d="M74 157L89 182L102 169L119 188L136 168L149 180L165 155Z" />
      <circle cx="119" cy="189" r="5.5" fill={paint("bell")} />
      <g className="elf-sleeve">
        <path d="M79 170Q54 175 33 145" fill="none" stroke={paint("hat")} strokeWidth="33" strokeLinecap="round" />
        <path d="M31 147C12 147 15 134 16 126L5 105C1 94 12 91 18 101L29 116C32 109 39 111 40 118C47 118 50 128 43 139Z" fill={paint("glove")} stroke="#e0b98d" strokeWidth="2" />
        <path d="M29 116L33 124M39 118L40 123" stroke="#e6c8a5" strokeLinecap="round" strokeWidth="3" />
        <rect x="16" y="137" width="38" height="16" rx="8" transform="rotate(-33 35 145)" fill={paint("red")} />
      </g>
      <g className="elf-face">
        <path d="M53 94C40 63 93 42 121 46C175 46 192 83 182 117Q181 158 158 147L77 148Q48 153 53 94" fill={paint("hair")} />
        {[false, true].map(flip => (
          <g key={String(flip)} transform={flip ? "translate(237 0) scale(-1 1)" : undefined}>
            <path d="M64 110Q26 86 30 100Q35 143 71 138" fill={paint("face")} />
            <path d="M61 117L40 105Q44 125 62 129" fill="#cd6352" />
            <circle cx="55" cy="138" r="6" fill={paint("bell")} />
          </g>
        ))}
        <path d="M61 106Q64 57 117 59Q179 59 177 111C196 187 41 186 61 106" fill={paint("face")} />
        <path d="M56 100Q61 105 78 87C79 99 102 101 109 79C121 95 143 94 146 79Q166 98 182 92L161 56L65 58Z" fill={paint("hair")} />
        <g fill="#ef6a5c" opacity=".57"><ellipse cx="78" cy="133" rx="14" ry="8" /><ellipse cx="158" cy="133" rx="14" ry="8" /></g>
        <path d="M72 131h1m5 3h1m5-4h1m68 0h1m5 4h1m5-3h1" stroke="#b8543b" strokeWidth="3" strokeLinecap="round" />
        <g stroke="#79311f" strokeWidth="4.5" strokeLinecap="round" fill="none">
          <path d={oops ? "M78 106Q88 106 94 99M141 99Q147 106 157 106" : "M77 103Q85 95 94 99M141 99Q152 95 158 103"} />
        </g>
        <g className="elf-eyes">
          {[89,146].map(x => happy ? (
            <path key={x} d={`M${x-8} 119q8-14 16 0`} fill="none" stroke="#39212a" strokeWidth="5.5" strokeLinecap="round" />
          ) : (
            <g key={x} transform={`translate(${x} 117)`}>
              <ellipse rx="8.5" ry={oops ? 11 : 9.5} fill="#39212a" />
              <circle cx="-3" cy="-4" r="3" fill="white" /><circle cx="3" cy="3" r="1.5" fill="#fff0cc" />
            </g>
          ))}
        </g>
        <ellipse cx="117" cy="128" rx="8" ry="5" fill="#ee895e" />
        {oops ? <ellipse cx="117" cy="145" rx="7" ry="8" fill="#742d2a" /> : (
          <g transform={happy ? "translate(-23 -29) scale(1.2)" : undefined}>
            <path fill="#742d2a" d="M101 138Q117 143 133 138C131 158 105 158 101 138" />
            <path fill="#f57169" d="M109 151Q117 143 126 151Q117 157 109 151" />
          </g>
        )}
        <path d="M51 87C63 42 95 16 157 10Q189 7 199 48Q177 27 165 41L183 77Z" fill={paint("hat")} />
        <path d="M148 21Q162 25 165 42Q150 38 145 41" fill="#0a513f" opacity=".55" />
        <path d="M70 60L80 41L90 53L103 32L114 45L128 25L140 41" stroke="#a8d69e" strokeWidth="4" opacity=".85" fill="none" />
        <path d="M58 79Q109 51 177 65" fill="none" stroke={paint("red")} strokeWidth="24" strokeLinecap="round" />
        <path d="M58 79Q109 51 177 65" fill="none" stroke="#ffbc8c" strokeWidth="5" strokeDasharray="2 8" />
        <circle cx="196" cy="49" r="14" fill={paint("bell")} />
        <path d="M185 54Q197 56 208 51M198 55l1 7" stroke="#af601c" strokeWidth="3" fill="none" />
        <circle cx="191" cy="44" r="3" fill="#fffde6" />
      </g>
      <path d="M147 191Q139 181 152 176Q152 163 164 170Q186 168 185 189Q179 203 147 191" fill={paint("glove")} stroke="#e0b98d" strokeWidth="2" />
      <path d="M152 177Q159 175 161 181M164 171L167 177" fill="none" stroke="#e6c8a5" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function ChitGuide({ title, mood = "hint", children, reaction }) {
  return (
    <div className="chit-guide">
      <svg className="elf-loop" viewBox="0 0 68 96" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M62 71C16 88 12 42 31 48C54 56 1 76 25 7" strokeDasharray="1 7" />
        <path d="M11 18L26 5L33 22" />
      </svg>
      <Elf key={reaction} mood={mood} />
      <div role="status" aria-atomic="true">
        <strong>{title}</strong><p>{children}</p>
      </div>
    </div>
  );
}
