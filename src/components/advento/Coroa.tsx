import type { CSSProperties } from "react";
import { VELAS, type Fase } from "@/lib/advento";
import "./coroa.css";

// Desenho da coroa (SVG): ramos em perspectiva, quatro velas e, no Natal, a vela branca do centro.
// As chamas tremulam com CSS; "acendendo" faz a chama nascer com um clarão.

const CORES = {
  roxo: ["#7b4aa6", "#4e2474"],
  rosa: ["#f0a9c4", "#c9668d"],
  branco: ["#fffdf6", "#e8dcc0"],
} as const;

// Posições das velas ao redor da coroa (vista de leve de cima), sem uma encobrir a outra.
const POSICOES = [
  { x: 55, y: 182, escala: 0.95 },
  { x: 122, y: 140, escala: 0.86 },
  { x: 265, y: 160, escala: 0.9 },
  { x: 198, y: 202, escala: 1 },
];

const FOLHAS = Array.from({ length: 46 }, (_, i) => {
  const t = (i / 46) * Math.PI * 2;
  return { x: 160 + Math.cos(t) * 112, y: 168 + Math.sin(t) * 34, giro: (t * 180) / Math.PI + (i % 2 ? 35 : -35), tom: i % 3 };
});
const FRUTOS = Array.from({ length: 12 }, (_, i) => {
  const t = (i / 12) * Math.PI * 2 + 0.25;
  return { x: 160 + Math.cos(t) * 118, y: 170 + Math.sin(t) * 37 };
});
const ESTRELAS = Array.from({ length: 22 }, (_, i) => ({ x: (i * 73) % 320, y: (i * 37) % 120, r: 0.6 + (i % 3) * 0.5, atraso: (i % 7) * 0.45 }));
const FAISCAS = Array.from({ length: 16 }, (_, i) => ({ x: 20 + ((i * 53) % 280), atraso: (i % 8) * 0.9, dur: 5 + (i % 4) }));

function Velinha({ indice, cor, x, y, escala, acesa, acendendo, rotulo }: {
  indice: string;
  cor: keyof typeof CORES;
  x: number;
  y: number;
  escala: number;
  acesa: boolean;
  acendendo: boolean;
  rotulo: string;
}) {
  const altura = cor === "branco" ? 90 : 78;
  const largura = cor === "branco" ? 30 : 24;
  const [claro, escuro] = CORES[cor];
  const topo = -altura;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} className="coroa-vela">
      <title>{rotulo}</title>
      <defs>
        <linearGradient id={`vela-${indice}`} x1="0" x2="1">
          <stop offset="0" stopColor={escuro} />
          <stop offset=".45" stopColor={claro} />
          <stop offset="1" stopColor={escuro} />
        </linearGradient>
      </defs>
      {acesa ? <circle className="coroa-halo" cx="0" cy={topo - 14} r="34" fill="url(#coroa-brilho)" /> : null}
      <rect x={-largura / 2} y={topo} width={largura} height={altura} rx="4" fill={`url(#vela-${indice})`} />
      <ellipse cx="0" cy={topo} rx={largura / 2} ry="4" fill={claro} />
      {acesa ? <path d={`M${-largura / 2 + 4} ${topo + 2} q2 9 -1 15 q4 -3 4 -15z`} fill={claro} opacity=".9" /> : null}
      <line x1="0" y1={topo} x2="0" y2={topo - 7} stroke="#2b2118" strokeWidth="1.6" strokeLinecap="round" />
      {acesa ? (
        <g className={`coroa-chama${acendendo ? " coroa-chama--acendendo" : ""}`} style={{ transformOrigin: `0px ${topo - 6}px`, animationDelay: `${(Number(indice.replace(/\D/g, "")) || 0) * 0.37}s` } as CSSProperties}>
          <path d={`M0 ${topo - 34} C 9 ${topo - 20}, 8 ${topo - 8}, 0 ${topo - 5} C -8 ${topo - 8}, -9 ${topo - 20}, 0 ${topo - 34}z`} fill="url(#coroa-chama)" />
          <path d={`M0 ${topo - 22} C 4 ${topo - 15}, 4 ${topo - 9}, 0 ${topo - 7} C -4 ${topo - 9}, -4 ${topo - 15}, 0 ${topo - 22}z`} fill="#fffbe6" />
        </g>
      ) : null}
    </g>
  );
}

export function Coroa({
  fase,
  acesas,
  acendendo = null,
  natalAceso = fase === "natal",
  cenario = false,
  className = "",
  rotulo,
}: {
  fase: Fase;
  acesas: number;
  /** Índice da vela que está sendo acesa agora (0 a 3), ou 4 para a vela de Cristo. */
  acendendo?: number | null;
  natalAceso?: boolean;
  /** Céu estrelado (véspera) e estrela com faíscas (Natal), só na versão grande. */
  cenario?: boolean;
  className?: string;
  rotulo?: string;
}) {
  const ordem = [1, 2, 0, 3]; // desenha do fundo para a frente
  const natal = fase === "natal";
  return (
    <svg
      viewBox="0 0 320 240"
      className={`coroa coroa--${fase} ${className}`}
      role="img"
      aria-label={rotulo ?? `Coroa do Advento com ${acesas} ${acesas === 1 ? "vela acesa" : "velas acesas"}${natalAceso ? " e a vela de Cristo" : ""}`}
    >
      <defs>
        <radialGradient id="coroa-brilho">
          <stop offset="0" stopColor="#ffd77a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="coroa-chama" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff8a1e" />
          <stop offset=".55" stopColor="#ffc53d" />
          <stop offset="1" stopColor="#fff2b0" />
        </linearGradient>
        <radialGradient id="coroa-calor" cx=".5" cy=".75" r=".6">
          <stop offset="0" stopColor="#ffcf70" stopOpacity={natal ? 0.38 : 0.12 + acesas * 0.05} />
          <stop offset="1" stopColor="#ffcf70" stopOpacity="0" />
        </radialGradient>
      </defs>

      {cenario && (fase === "vespera" || natal) ? (
        <g className="coroa-ceu" aria-hidden="true">
          {ESTRELAS.map((e, i) => (
            <circle key={i} cx={e.x} cy={e.y} r={e.r} fill="#fff6d8" style={{ animationDelay: `${e.atraso}s` }} />
          ))}
        </g>
      ) : null}
      {cenario && natal ? (
        <g className="coroa-belem" aria-hidden="true">
          <g className="coroa-raios" style={{ transformOrigin: "160px 20px" }}>
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="160" y1="20" x2={160 + Math.cos((i * Math.PI) / 6) * 24} y2={20 + Math.sin((i * Math.PI) / 6) * 24} stroke="#ffe39a" strokeWidth={i % 3 ? 0.8 : 1.6} strokeLinecap="round" />
            ))}
          </g>
          <path d="M160 8 L163.5 17 L173 20 L163.5 23 L160 33 L156.5 23 L147 20 L156.5 17 Z" fill="#fff4c2" />
          {FAISCAS.map((f, i) => (
            <circle key={i} className="coroa-faisca" cx={f.x} cy="-6" r="1.3" fill="#ffd56b" style={{ animationDelay: `${f.atraso}s`, animationDuration: `${f.dur}s` }} />
          ))}
        </g>
      ) : null}

      <ellipse cx="160" cy="170" rx="150" ry="62" fill="url(#coroa-calor)" />
      <ellipse cx="160" cy="174" rx="122" ry="40" fill="#1d3a26" opacity=".35" />
      {FOLHAS.filter((f) => f.y < 168).map((f, i) => (
        <ellipse key={`a${i}`} cx={f.x} cy={f.y} rx="15" ry="6" transform={`rotate(${f.giro} ${f.x} ${f.y})`} fill={["#2f6b3c", "#3f8a4d", "#25553a"][f.tom]} />
      ))}

      {natal || natalAceso ? (
        <Velinha indice="c" cor="branco" x={160} y={172} escala={1} acesa={natalAceso} acendendo={acendendo === 4} rotulo="Vela de Cristo" />
      ) : null}
      {ordem.map((i) => (
        <Velinha
          key={i}
          indice={`v${i}`}
          cor={VELAS[i].cor}
          {...POSICOES[i]}
          acesa={i < acesas}
          acendendo={acendendo === i}
          rotulo={`${i + 1}º domingo: ${VELAS[i].nome}`}
        />
      ))}

      {FOLHAS.filter((f) => f.y >= 168).map((f, i) => (
        <ellipse key={`b${i}`} cx={f.x} cy={f.y} rx="15" ry="6" transform={`rotate(${f.giro} ${f.x} ${f.y})`} fill={["#2f6b3c", "#3f8a4d", "#25553a"][f.tom]} />
      ))}
      {FRUTOS.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r="3.4" fill="#b3263a" stroke="#7e1426" strokeWidth=".6" />
      ))}
    </svg>
  );
}
