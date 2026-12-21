import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="text-8xl">🦊</div>
      <h1 className="font-black text-3xl mt-4">الصفحة ما كايناش / Page introuvable</h1>
      <p className="font-semibold text-ink/65 mt-2">
        هاد الصفحة ما لقيناهاش. Cette page n&apos;existe pas — mais le français, lui, t&apos;attend !
      </p>
      <Link href="/" className="btn-chunky inline-block mt-6 rounded-2xl px-6 py-3 font-extrabold text-white bg-leaf">
        رجع للرئيسية / Retour à l&apos;accueil
      </Link>
    </main>
  );
}
