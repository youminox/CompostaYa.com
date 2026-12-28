import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description:
    "Datos identificativos del titular legal de CompostaYa.com y canales directos de contacto editorial.",
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]">
            Identificación del Titular
          </p>
          <h1 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
            Aviso Legal y Contacto.
          </h1>
        </div>

        <div className="rounded-[2rem] border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-4 text-[15px] leading-relaxed text-[#251f1c]">
          <ul className="space-y-2">
            <li><strong>Sitio web:</strong> {SITE_DOMAIN} ({SITE_URL})</li>
            <li>
              <strong>Propietario legal:</strong>{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
                {LEGAL_OWNER.name}
              </Link>
            </li>
            <li><strong>Domicilio:</strong> {LEGAL_OWNER.address}</li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
          </ul>
          <p className="pt-2">
            Para consultas editoriales, solicitud de actualización de datos técnicos de productos o comunicaciones legales relacionadas con <strong>{SITE_DOMAIN}</strong>, escríbenos directamente a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
