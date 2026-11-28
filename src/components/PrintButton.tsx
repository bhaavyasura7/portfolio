"use client";

/** Opens the browser's print dialog so the resume can be saved as a PDF. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full bg-pink-100 px-5 py-2.5 text-[14px] font-semibold text-[#2a0a1c] transition-transform duration-200 hover:-translate-y-0.5"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
        <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
      </svg>
      Save as PDF
    </button>
  );
}
