import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description:
    "Declaración oficial de participación de CompostaYa.com en el Programa de Afiliados de Amazon España y Amazon Estados Unidos/Latinoamérica.",
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Transparencia Comercial
          </p>
          <h1 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
            Aviso de Afiliados de Amazon.
          </h1>
        </div>

        <div className="rounded-[2rem] border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-4 text-[15px] leading-relaxed text-[#251f1c]">
          <p>
            <strong>{SITE_DOMAIN}</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong> (domiciliado en {LEGAL_OWNER.address}, correo electrónico{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            ), participa en el Programa de Afiliados de Amazon EU (Amazon.es) y en el Programa de Afiliados de Amazon Services LLC (Amazon.com), programas de publicidad diseñados para ofrecer a los sitios web un modo de obtener comisiones por publicidad mediante la inclusión de enlaces hacia Amazon.es y Amazon.com.
          </p>
          <p>
            <strong>En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong> Esto no supone ningún incremento de precio ni coste adicional para el usuario comprador.
          </p>
          <p>
            Todos los enlaces salientes hacia Amazon en nuestras comparativas, fichas de producto, tablas y calculadora incorporan el atributo técnico <code>rel=&quot;nofollow sponsored&quot;</code> siguiendo estrictamente las directrices de calidad de Google.
          </p>
          <p>
            Amazon y el logotipo de Amazon son marcas registradas de Amazon.com, Inc. o sus afiliados. Los precios, la disponibilidad y las condiciones de envío dependen exclusivamente de Amazon en el momento de la compra.
          </p>
          <p className="pt-2 text-sm text-[#5d4f47]">
            Consulta también nuestra{" "}
            <Link href="/sobre-nosotros/" className="font-bold text-[#100d0c] underline">
              Metodología Editorial
            </Link>{" "}
            y{" "}
            <Link href="/politica-de-privacidad/" className="font-bold text-[#100d0c] underline">
              Política de Privacidad
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
