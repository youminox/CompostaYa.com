import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-24 sm:py-32">
      <div className="wrap max-w-2xl text-center space-y-6">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
          Error 404 · Página no encontrada
        </p>
        <h1 className="ravel-h text-5xl sm:text-7xl text-[#100d0c]">
          Esta guía no existe.
        </h1>
        <p className="text-base text-[#3d332e]">
          La ruta solicitada pudo haber cambiado o todavía no forma parte del catálogo publicado. Puedes calcular el tamaño ideal de tu compostadora o explorar nuestras categorías activas.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href="/" className="btn">
            Volver al inicio
          </Link>
          <Link href="/calculadora/" className="more text-[#100d0c]">
            Abrir Calculadora
          </Link>
        </div>
      </div>
    </section>
  );
}
