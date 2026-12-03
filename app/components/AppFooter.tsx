import { BRAND_EN } from "@/lib/brand";

/** The one footer used on every screen: copyright left, "Powered by" centre, shop name right. */
export default function AppFooter({ className = "" }: { className?: string }) {
  const brand = BRAND_EN.toUpperCase();
  return (
    <footer className={`mt-auto w-full pt-6 pb-3 ${className}`}>
      <div className="flex flex-col items-center gap-2 border-t border-black/10 pt-6 text-[11px] font-black uppercase tracking-wide text-black sm:flex-row sm:justify-between">
        <p>© 2026 All Rights Reserved. {brand}.</p>
        <p>
          Powered by{" "}
          <a
            href="https://www.cenexasystems.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#8B6914] hover:underline"
          >
            Cenexa Systems
          </a>{" "}
          @2026
        </p>
        <p className="flex items-center gap-2 italic text-black/50">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8B6914]" aria-hidden="true" />
          {brand}
        </p>
      </div>
    </footer>
  );
}
