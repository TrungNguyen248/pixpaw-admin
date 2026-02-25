import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#111] p-4 font-sans text-stone-800">
      <main className="flex w-full max-w-md flex-col items-center justify-center gap-8 rounded-sm bg-white p-12 text-center shadow-2xl animate-in fade-in zoom-in duration-500">
        {/* Icon Logo */}
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-stone-50 text-black ring-1 ring-stone-100">
          <ShieldCheck size={40} strokeWidth={1.5} />
        </div>

        {/* Branding */}
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tighter">PIXPAW</h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">
            Administration System
          </p>
        </div>

        {/* Description */}
        <p className="text-sm text-stone-500 leading-relaxed px-4">
          Welcome to the internal management portal. Access is restricted to
          authorized personnel only.
        </p>

        {/* Action Button */}
        <Link
          href="/admin"
          className="group flex h-14 w-full items-center justify-center gap-3 rounded-sm bg-black px-8 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-stone-800 hover:shadow-xl active:scale-95"
        >
          Access Dashboard
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>

        {/* Footer info */}
        <div className="mt-4 flex flex-col gap-1 text-[10px] text-stone-300 uppercase tracking-wider">
          <span>Secure Connection</span>
          <span>© 2026 PixPaw Inc.</span>
        </div>
      </main>
    </div>
  );
}
