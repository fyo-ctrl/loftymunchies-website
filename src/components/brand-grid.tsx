"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GRID_LOGO, logoBox } from "@/lib/logo";
import type { Locale } from "@/lib/routes";

export type BrandCard = {
  uid: string;
  name: string;
  href: string;
  logo: string;
  alt: string;
  category: string;
  text: string;
  town: string;
  dark: boolean;
  mono: boolean;
  width: number;
  height: number;
};

const LABELS: Record<Locale, Record<string, string>> = {
  "en-gb": { all: "All", savoury: "Savoury", sweet: "Sweet", functional: "Functional", drinks: "Drinks" },
  "pt-pt": { all: "Tudo", savoury: "Salgados", sweet: "Doces", functional: "Funcionais", drinks: "Bebidas" },
};

export function BrandGrid({ brands, locale }: { brands: BrandCard[]; locale: Locale }) {
  const [filter, setFilter] = useState("all");
  const labels = LABELS[locale];
  const categories = ["all", "savoury", "sweet", "functional", "drinks"];
  const visible = useMemo(
    () => brands.filter((brand) => filter === "all" || brand.category === filter),
    [brands, filter],
  );
  return (
    <>
      <div className="filters" role="tablist">
        {categories.map((category) => (
          <button key={category} type="button" className={filter === category ? "on" : undefined} onClick={() => setFilter(category)}>
            {labels[category]}
          </button>
        ))}
      </div>
      <div className="brand-grid">
        {visible.map((brand) => (
          <Link key={brand.uid} href={brand.href} className="brand-card">
            <div className="logo-slot" style={brand.dark ? { background: "var(--purple)", borderRadius: 12 } : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.logo} alt={brand.alt} width={logoBox(brand.width, brand.height, GRID_LOGO).width} height={logoBox(brand.width, brand.height, GRID_LOGO).height} style={{ maxWidth: "100%", height: "auto", filter: brand.mono || brand.dark ? undefined : "grayscale(1)", opacity: brand.mono || brand.dark ? 1 : 0.8 }} />
            </div>
            <h3>{brand.name}</h3>
            {brand.text ? <p>{brand.text}</p> : null}
            <div className="meta">{[labels[brand.category] || brand.category, brand.town].filter(Boolean).join(" · ")}</div>
          </Link>
        ))}
      </div>
    </>
  );
}
