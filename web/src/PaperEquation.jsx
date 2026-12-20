import katex from "katex";
import "katex/dist/katex.min.css";

// Transcribed from the linked pages. Preserve the authors’ symbols and identifiers.
const formulas = {
  santa: String.raw`\begin{aligned}
\forall i\in V\quad &\sum_{j\in\delta^+(i)} x_{ij}=1 &&(1)\\[6pt]
\forall i\in V\quad &\sum_{j\in\delta^-(i)} x_{ji}=1. &&(2)
\end{aligned}`,
  zk: String.raw`\begin{aligned}
\mathcal{R}=\{(w,x)&\in\mathcal{W}\times\mathcal{X}:\\
 &\varphi_1(w,x),\varphi_2(w,x),\ldots,\varphi_m(w,x)\}
\end{aligned}`,
  lean: String.raw`\begin{aligned}
&\mathtt{if\ forbids.isEmpty\ \&\&\ !permits.isEmpty}\\
&\mathtt{then\ \{\ decision\ :=\ .allow,}\\
&\qquad\mathtt{policies\ :=\ permits\ \}}\\
&\mathtt{else\ \{\ decision\ :=\ .deny,}\\
&\qquad\mathtt{policies\ :=\ forbids\ \}}
\end{aligned}`,
  vgd: String.raw`\begin{aligned}
 &(\exists\ (\mathtt{policy}:\mathtt{Policy}),\\
 &\quad\mathtt{policy}\in\mathtt{policies}\ \land\\
 &\quad\mathtt{policy.effect}=\mathtt{forbid}\ \land\\
 &\quad\mathtt{satisfied\ policy\ request\ entities})\to\\
 &(\mathtt{isAuthorized\ request\ entities\ policies})\\
 &\qquad\mathtt{.decision}=\mathtt{deny}
\end{aligned}`,
  cedar: String.raw`\begin{aligned}
 &\mathrm{evaluate}(e)=v\ \text{where}\ \mu,\sigma\vdash e\longrightarrow^{*}v\\[3pt]
 &C_S=\{c\mid c\in\mathrm{slice}(\sigma,C)\ \land\\
 &\qquad\mathrm{evaluate}(\mathrm{toexp}(c))=\mathrm{true}\}\\[3pt]
 &\mathrm{forbids}(C_S)=\varnothing\ \land\ \mathrm{permits}(C_S)\ne\varnothing
\end{aligned}`,
};

export default function PaperEquation({ id }) {
  const html = katex.renderToString(formulas[id], {
    displayMode: true,
    strict: "error",
  });
  return (
    <div
      className="formula-render"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
