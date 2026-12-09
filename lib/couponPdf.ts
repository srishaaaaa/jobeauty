/** Black-and-ivory coupon PDF with a gold vanity-mirror arch, shared by the public coupon page. Uses only built-in PDF fonts (no ₹ glyph, so "Rs."). */

export type CouponShop = { name: string; phone: string; address: string; instagram: string };
export type CouponPdfData = { code: string; percentage: number; minOrder: number; expiry: string | null; personal: boolean };

const INK = "#0B0B0B"; // same black as the logo, so its square edge disappears
const IVORY = "#FBF5E6";
const GOLD = "#D4AF37";
const GOLD_DEEP = "#8A6A1E";
const GOLD_SOFT = "#F6E3B4";
const CHAMPAGNE = "#F1E3BC";
const WATERMARK = "#EFE3C2";
const TEXT = "#17130B";
const MUTED = "#6B6253";

const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
const inr = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

/** Draws the coupon as a vector PDF card (210 × 105 mm). `logo` is a JPEG data URL or null. */
export function buildCouponPdf(JsPDF: typeof import("jspdf").jsPDF, shop: CouponShop, c: CouponPdfData, customerName: string, logo: string | null) {
  const doc = new JsPDF({ orientation: "landscape", unit: "mm", format: [210, 105] });
  const W = 210;
  const H = 105;

  // jsPDF's centring ignores charSpace, so centre spaced text by hand.
  const spaced = (text: string, cx: number, y: number, space: number) => {
    const w = doc.getTextWidth(text) + space * (text.length - 1);
    doc.text(text, cx - w / 2, y, { charSpace: space });
  };
  const ornament = (cx: number, y: number, half: number) => {
    doc.setDrawColor(GOLD);
    doc.setLineWidth(0.25);
    doc.line(cx - half, y, cx - 2.5, y);
    doc.line(cx + 2.5, y, cx + half, y);
    doc.setFillColor(GOLD);
    doc.triangle(cx - 1.1, y, cx, y - 1.1, cx + 1.1, y, "F");
    doc.triangle(cx - 1.1, y, cx, y + 1.1, cx + 1.1, y, "F");
  };
  // An arch: straight sides with a half-circle top, closed along the bottom.
  const arch = (cx: number, top: number, bottom: number, r: number, width: number) => {
    const k = r * 0.5523;
    doc.setDrawColor(GOLD);
    doc.setLineWidth(width);
    doc.lines(
      [
        [0, top + r - bottom],
        [0, -k, r - k, -r, r, -r],
        [k, 0, r, r - k, r, r],
        [0, bottom - top - r],
      ],
      cx - r,
      bottom,
      [1, 1],
      "S",
      true,
    );
  };

  doc.setFillColor(INK);
  doc.rect(0, 0, W, H, "F");
  doc.setDrawColor(GOLD_DEEP);
  doc.setLineWidth(0.3);
  doc.roundedRect(2.5, 2.5, W - 5, H - 5, 3, 3, "S");

  // ── Studio side ──
  const split = 74;
  const cx = split / 2 + 1;
  arch(cx, 8, 70, 27, 0.55);
  arch(cx, 10.2, 67.8, 24.8, 0.2);
  if (logo) doc.addImage(logo, "JPEG", cx - 20, 22, 40, 40);

  doc.setFont("times", "bold");
  doc.setTextColor(GOLD);
  doc.setFontSize(12.5);
  const nameLines = doc.splitTextToSize(shop.name, split - 14);
  doc.text(nameLines, cx, 78, { align: "center", lineHeightFactor: 1.15 });
  ornament(cx, 85.5, 18);
  doc.setFont("times", "italic");
  doc.setTextColor(GOLD_SOFT);
  doc.setFontSize(9.5);
  doc.text(doc.splitTextToSize(customerName ? `Reserved for ${customerName}` : "With our compliments", split - 12)[0], cx, 93, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5.4);
  doc.setTextColor(GOLD_DEEP);
  spaced("BEAUTY PRIVILEGE CARD", cx, 98.5, 1.1);

  // ── Offer side ──
  doc.setFillColor(IVORY);
  doc.roundedRect(split, 5, W - split - 5, H - 10, 4, 4, "F");
  // Soft ivory-to-champagne gradient, built from thin strips inside the frame.
  const gx = split + 3.5, gy = 8.5, gw = W - split - 12, gh = H - 17, steps = 48;
  const from = [255, 253, 247], to = [241, 227, 188];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    doc.setFillColor(...(from.map((a, k) => Math.round(a + (to[k] - a) * t)) as [number, number, number]));
    doc.rect(gx, gy + (gh / steps) * i, gw, gh / steps + 0.15, "F");
  }
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.35);
  doc.roundedRect(split + 2.5, 7.5, W - split - 10, H - 15, 2.8, 2.8, "S");

  const mid = (split + W - 5) / 2;
  // Faint monogram rings behind the offer
  doc.setDrawColor(WATERMARK);
  doc.setLineWidth(0.5);
  doc.circle(mid, 31, 23, "S");
  doc.setLineWidth(0.2);
  doc.circle(mid, 31, 25, "S");
  // Gold corner flourishes
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.5);
  const fx0 = split + 5, fx1 = W - 12.5, fy0 = 10, fy1 = H - 10;
  for (const [x, y, dx, dy] of [[fx0, fy0, 1, 1], [fx1, fy0, -1, 1], [fx0, fy1, 1, -1], [fx1, fy1, -1, -1]] as const) {
    doc.line(x, y, x + dx * 6, y);
    doc.line(x, y, x, y + dy * 6);
  }
  // Ticket notches where the two sides meet
  for (const y of [5, H - 5]) {
    doc.setFillColor(INK);
    doc.circle(split, y, 3.4, "F");
    doc.setDrawColor(GOLD);
    doc.setLineWidth(0.3);
    doc.circle(split, y, 3.4, "S");
  }
  const x0 = split + 11;
  const right = W - 14;

  doc.setFont("helvetica", "bold");
  doc.setTextColor(GOLD_DEEP);
  doc.setFontSize(7.2);
  spaced(c.personal ? "A PERSONAL BEAUTY PRIVILEGE" : "AN EXCLUSIVE BEAUTY PRIVILEGE", mid, 16, 1.1);

  // "35% off", centred as one unit
  const pct = `${c.percentage}%`;
  doc.setFont("times", "bold");
  doc.setFontSize(52);
  const pctW = doc.getTextWidth(pct);
  doc.setFont("times", "italic");
  doc.setFontSize(24);
  const offW = doc.getTextWidth("off");
  const start = mid - (pctW + 3 + offW) / 2;
  doc.setTextColor(GOLD_DEEP);
  doc.text("off", start + pctW + 3, 35);
  doc.setFont("times", "bold");
  doc.setFontSize(52);
  doc.setTextColor(TEXT);
  doc.text(pct, start, 35);

  doc.setFont("times", "italic");
  doc.setTextColor(MUTED);
  doc.setFontSize(10.5);
  doc.text(c.minOrder > 0 ? `on your visit of Rs. ${inr(c.minOrder)} and above` : "on your next visit with us", mid, 43, { align: "center" });
  ornament(mid, 48, 26);

  // Code box
  doc.setFillColor(INK);
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.45);
  doc.roundedRect(x0, 53, right - x0, 16, 2.5, 2.5, "FD");
  doc.setDrawColor(GOLD_DEEP);
  doc.setLineWidth(0.2);
  doc.setLineDashPattern([1.2, 1], 0);
  doc.roundedRect(x0 + 1.2, 54.2, right - x0 - 2.4, 13.6, 1.8, 1.8, "S");
  doc.setLineDashPattern([], 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.setTextColor(GOLD);
  doc.text("PRIVILEGE CODE", x0 + 5, 58.5, { charSpace: 0.7 });
  doc.text("VALID TILL", right - 5, 58.5, { align: "right" });
  doc.setFontSize(8.5);
  doc.setTextColor("#FFFFFF");
  doc.text(c.expiry ? fmtDate(c.expiry) : "No expiry", right - 5, 65, { align: "right" });
  // Long codes shrink so they never run into the date.
  doc.setFont("courier", "bold");
  doc.setFontSize(17);
  const room = right - x0 - 46;
  const codeW = doc.getTextWidth(c.code) + 1.2 * (c.code.length - 1);
  if (codeW > room) doc.setFontSize((17 * room) / codeW);
  doc.setTextColor(GOLD_SOFT);
  doc.text(c.code, x0 + 5, 65.5, { charSpace: codeW > room ? 0.4 : 1.2 });

  // Terms + contact
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(MUTED);
  const terms = `Present this code at the studio counter. ${c.personal ? "Valid only for the mobile number it was sent to." : "Cannot be combined with other offers."}`;
  doc.text(terms, mid, 75.5, { align: "center" });
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.2);
  doc.line(x0, 79.5, right, 79.5);
  doc.setTextColor(TEXT);
  const contact: string[] = [
    ...(shop.address ? doc.splitTextToSize(shop.address, right - x0).slice(0, 2) : []),
    [shop.phone && `Ph: ${shop.phone}`, shop.instagram && `Instagram: @${shop.instagram}`].filter(Boolean).join("   ·   "),
  ].filter(Boolean);
  doc.text(contact, mid, 84.5, { align: "center", lineHeightFactor: 1.5 });

  return doc;
}

export const couponPdfFileName = (shop: CouponShop, c: CouponPdfData) =>
  `${shop.name.replace(/[^A-Za-z0-9]+/g, "-")}-${c.code}.pdf`;
