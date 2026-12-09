"use client";

import React, { useState } from "react";
import { Copy, Check, Download, Loader2, MapPin, Phone, AtSign } from "lucide-react";
import { buildCouponPdf, couponPdfFileName } from "@/lib/couponPdf";

export type CouponCardData = {
  code: string;
  percentage: number;
  minOrder: number;
  expiry: string | null; // YYYY-MM-DD
  personal: boolean;
  status: "valid" | "expired" | "inactive" | "used_up";
};

type Shop = { name: string; phone: string; address: string; instagram: string };

const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const inr = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

const STATUS_TEXT: Record<Exclude<CouponCardData["status"], "valid">, string> = {
  expired: "This privilege has expired.",
  inactive: "This privilege is no longer active.",
  used_up: "This privilege has reached its usage limit.",
};

// Gold foil for display text on the black side of the card.
const FOIL = "bg-gradient-to-b from-[#FBEFC7] via-[#D4AF37] to-[#A07D24] bg-clip-text text-transparent";
const PAGE_BG = "bg-[radial-gradient(ellipse_at_top,#2B2212_0%,#0D0B08_48%,#050505_100%)]";
const FOIL_EDGE = "bg-gradient-to-br from-[#FBEFC7] via-[#B8912F] to-[#6B5316]";

/** Loads the logo and shrinks it to a small JPEG so the PDF stays light. */
async function logoDataUrl(): Promise<string | null> {
  try {
    const img = new Image();
    img.src = "/logo.png";
    await img.decode();
    const size = 480;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#0B0B0B"; // matches the logo's own black
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.92);
  } catch {
    return null;
  }
}

async function downloadPdf(shop: Shop, c: CouponCardData, customerName: string) {
  const [{ jsPDF }, logo] = await Promise.all([import("jspdf"), logoDataUrl()]);
  buildCouponPdf(jsPDF, shop, c, customerName, logo).save(couponPdfFileName(shop, c));
}

/** Gold hairlines meeting at a small diamond. */
function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9A236]" />
      <span className="h-1.5 w-1.5 rotate-45 bg-[#C9A236]" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C9A236]" />
    </div>
  );
}

/** The logo inside a double gold arch, like a lit vanity mirror. */
function Arch({ shopName }: { shopName: string }) {
  return (
    <div className="rounded-b-lg rounded-t-full border border-[#D4AF37]/70 p-1.5">
      <div className="flex flex-col items-center rounded-b-md rounded-t-full border border-[#D4AF37]/35 bg-[radial-gradient(ellipse_at_50%_35%,rgba(212,175,55,0.2),transparent_70%)] px-5 pb-4 pt-6 md:px-7 md:pb-8 md:pt-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt={`${shopName} logo`} className="h-[clamp(5rem,15dvh,7rem)] w-[clamp(5rem,15dvh,7rem)] rounded-full object-cover mix-blend-lighten md:h-40 md:w-40" />
      </div>
    </div>
  );
}

export default function CouponView({ shop, coupon, customerName }: { shop: Shop; coupon: CouponCardData | null; customerName: string }) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!coupon) {
    return (
      <main className={`flex min-h-[100dvh] w-full items-center justify-center p-6 ${PAGE_BG}`}>
        <div className={`rounded-[1.75rem] p-px shadow-2xl ${FOIL_EDGE}`}>
          <div className="flex max-w-sm flex-col items-center rounded-[1.7rem] bg-[#0B0B0B] px-8 py-10 text-center">
            <Arch shopName={shop.name} />
            <h1 className={`mt-6 font-serif text-2xl font-bold ${FOIL}`}>Privilege not found</h1>
            <Ornament className="my-4 w-32" />
            <p className="text-sm leading-relaxed text-[#B9B2A3]">Please check the link, or ask {shop.name} to send it again.</p>
          </div>
        </div>
      </main>
    );
  }

  const valid = coupon.status === "valid";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  const download = async () => {
    setBusy(true);
    setError("");
    try {
      await downloadPdf(shop, coupon, customerName);
    } catch {
      setError("Could not create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const details = [
    { k: "Valid Till", v: coupon.expiry ? fmtDate(coupon.expiry) : "No expiry" },
    { k: "Minimum Bill", v: coupon.minOrder > 0 ? `₹${inr(coupon.minOrder)}` : "None" },
    { k: "Redeem At", v: "Studio counter" },
  ];

  return (
    // Landscape card on desktop, portrait card on phones.
    <main className={`relative flex min-h-[100dvh] w-full items-center justify-center overflow-x-hidden p-3 sm:p-6 ${PAGE_BG}`}>
      <div className={`relative w-full max-w-[390px] rounded-[1.75rem] p-[1.5px] shadow-[0_40px_100px_-30px_rgba(212,175,55,0.5)] md:max-w-[900px] ${FOIL_EDGE}`}>
        <div className="flex flex-col overflow-hidden rounded-[1.7rem] bg-[#0B0B0B] md:flex-row">
          {/* ── Studio side (black) ── */}
          <div className="flex shrink-0 flex-col items-center justify-center px-6 py-6 text-center md:w-[36%] md:py-10">
            <Arch shopName={shop.name} />
            <h1 className={`mt-4 font-serif text-xl font-semibold leading-tight md:mt-6 md:text-[22px] ${FOIL}`}>{shop.name}</h1>
            <Ornament className="mt-3 w-36" />
            <p className="mt-3 font-serif text-sm italic text-[#E9DDBF]">
              {customerName ? (
                <>Reserved for <span className="font-semibold not-italic text-[#FBEFC7]">{customerName}</span></>
              ) : (
                "With our compliments"
              )}
            </p>
          </div>

          {/* ── Offer side (ivory) ── */}
          <div className="relative min-w-0 flex-1 bg-gradient-to-br from-[#FFFDF7] via-[#FBF5E6] to-[#F3E7C6] p-2.5 md:p-3">
            <div className="relative flex h-full flex-col rounded-2xl border border-[#C9A236]/60 px-4 py-5 text-center md:px-7 md:py-6">
              <span aria-hidden className="pointer-events-none absolute left-1/2 top-[3.2rem] h-44 w-44 -translate-x-1/2 rounded-full border border-[#C9A236]/30" />
              {["left-2 top-2 border-l border-t", "right-2 top-2 border-r border-t", "bottom-2 left-2 border-b border-l", "bottom-2 right-2 border-b border-r"].map((c) => (
                <span key={c} aria-hidden className={`pointer-events-none absolute h-3.5 w-3.5 border-[#C9A236] ${c}`} />
              ))}
              <p className="text-[9px] font-semibold uppercase tracking-[0.45em] text-[#8A6A1E]">
                {coupon.personal ? "A Personal Beauty Privilege" : "An Exclusive Beauty Privilege"}
              </p>

              <div className="mt-3 flex items-end justify-center gap-2.5">
                <span className="font-serif lining-nums text-[clamp(4rem,13dvh,6rem)] font-bold leading-none text-[#17130B]">
                  {coupon.percentage}%
                </span>
                <span className="pb-1 font-serif text-2xl font-medium italic text-[#A07D24] md:text-3xl">off</span>
              </div>
              <p className="mt-2 font-serif text-[15px] italic lining-nums text-[#5F5646]">
                {coupon.minOrder > 0 ? `on your visit of ₹${inr(coupon.minOrder)} and above` : "on your next visit with us"}
              </p>
              <Ornament className="mx-auto mt-3 w-44" />

              {/* Code */}
              <button
                type="button"
                onClick={copy}
                className="group mt-4 flex w-full items-center justify-between gap-3 rounded-xl border border-[#D4AF37] bg-[#0B0B0B] px-4 py-3 text-left shadow-[inset_0_0_0_3px_#0B0B0B,inset_0_0_0_4px_rgba(212,175,55,0.35)] transition-colors hover:bg-[#17130B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B]"
              >
                <span className="min-w-0">
                  <span className="block text-[8.5px] font-semibold uppercase tracking-[0.35em] text-[#D4AF37]">Privilege Code</span>
                  <span className="mt-0.5 block break-all font-mono text-[21px] font-bold tracking-[0.2em] text-[#F6E3B4]">{coupon.code}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-b from-[#F6E3B4] to-[#C9A236] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0B0B0B]">
                  {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
                </span>
              </button>

              {/* Details */}
              <div className="mt-4 grid grid-cols-3 divide-x divide-[#C9A236]/40">
                {details.map((d) => (
                  <div key={d.k} className="px-1.5">
                    <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#8A6A1E]">{d.k}</p>
                    <p className="mt-1 text-[12px] font-semibold text-[#17130B]">{d.v}</p>
                  </div>
                ))}
              </div>

              {!valid && (
                <p className="mt-3 rounded-lg border border-[#8B1E2D]/30 bg-[#8B1E2D]/5 px-3 py-2 text-xs font-semibold text-[#8B1E2D]">
                  {STATUS_TEXT[coupon.status as Exclude<CouponCardData["status"], "valid">]}
                </p>
              )}

              <button
                type="button"
                onClick={download}
                disabled={busy || !valid}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B0B0B] py-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#F6E3B4] shadow-[0_12px_28px_-12px_rgba(11,11,11,0.7)] transition-all hover:bg-[#211B0E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B] active:scale-[0.99] disabled:opacity-50"
              >
                {busy ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
                {busy ? "Preparing…" : "Download Privilege"}
              </button>
              {error && <p className="mt-1.5 text-xs font-semibold text-[#8B1E2D]">{error}</p>}

              <p className="mt-3 text-[11px] leading-relaxed text-[#6B6253]">
                Present this code at the studio counter.{" "}
                {coupon.personal ? "Valid only for the mobile number it was sent to." : "Cannot be combined with other offers."}
              </p>

              {/* Contact */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-[#C9A236]/35 pt-3 text-[10.5px] text-[#6B6253]">
                {shop.address && (
                  <span className="block w-full text-balance"><MapPin size={11} className="mr-1 inline -translate-y-px text-[#A07D24]" />{shop.address}</span>
                )}
                {shop.phone && (
                  <span className="flex items-center gap-1.5"><Phone size={11} className="shrink-0 text-[#A07D24]" /> {shop.phone}</span>
                )}
                {shop.instagram && (
                  <span className="flex items-center gap-1.5"><AtSign size={11} className="shrink-0 text-[#A07D24]" /> {shop.instagram}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
