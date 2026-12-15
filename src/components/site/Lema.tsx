"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";

/** Lema do rodapé. Cinco toques seguidos abrem o painel de publicações (acesso discreto). */
export function Lema() {
  const router = useRouter();
  const toques = useRef({ n: 0, t: 0 });
  return (
    <div
      className="motto"
      onClick={(e) => {
        const agora = e.timeStamp;
        const s = toques.current;
        s.n = agora - s.t < 700 ? s.n + 1 : 1;
        s.t = agora;
        if (s.n >= 5) {
          s.n = 0;
          router.push("/painel/publicacoes");
        }
      }}
    >
      Ad Maiorem Dei Gloriam
    </div>
  );
}
