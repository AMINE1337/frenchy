"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="text-8xl">🦊</div>
      <h1 className="font-black text-3xl mt-4">Oups ! Kayn mochkil sghir</h1>
      <p className="font-semibold text-ink/65 mt-2">
        Un petit problème. Ton progrès est gardé sur ton téléphone. Essaie encore :
      </p>
      <button
        type="button"
        onClick={reset}
        className="btn-chunky mt-6 rounded-2xl px-6 py-3 font-extrabold text-white bg-leaf"
      >
        ↺ Réessayer / 3awed jarreb
      </button>
    </main>
  );
}
