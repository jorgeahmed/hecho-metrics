'use client'

export default function ScrollToTopButton() {
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="inline-flex items-center gap-2 rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] active:scale-[0.98] transition-all px-8 py-4 text-white font-bold text-lg shadow-lg shadow-[#6c63ff]/20"
    >
      Analizar mi sitio gratis →
    </button>
  )
}
