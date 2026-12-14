import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Liturgia Diária",
  description:
    "Acompanhe as leituras, salmos, Evangelho, Missal e calendário litúrgico do dia.",
  alternates: {
    canonical: "/liturgia",
  },
};

export default function LiturgiaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
