import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description:
    "Política de privacidad, protección de datos, cookies y tratamiento de información de usuarios en CompostaYa.com.",
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] border border-[#d6c5b8] bg-[#f5ede7] p-7 sm:p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#14532d]">
            Protección de Datos
          </p>
          <h1 className="ravel-h mt-2 text-3xl sm:text-5xl text-[#100d0c]">
            Política de Privacidad.
          </h1>
        </div>

        <div className="rounded-[2rem] border border-[#d6c5b8] bg-white p-7 sm:p-9 space-y-4 text-[15px] leading-relaxed text-[#251f1c]">
          <p>
            El presente sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
            <strong>{LEGAL_OWNER.name}</strong>, domiciliado en <strong>{LEGAL_OWNER.address}</strong>, con correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">1. Datos que recopilamos</h2>
          <p>
            {SITE_DOMAIN} no requiere registro de usuario para utilizar la Calculadora Interactiva ni para leer las guías. Cuando utilizas voluntariamente nuestro chat de asistencia técnica sobre compostaje, almacenamos únicamente el identificador anónimo de sesión, la URL desde la que consultas y los mensajes enviados para ofrecerte respuestas precisas y mejorar el soporte editorial.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">2. Cookies, Google AdSense y Amazon Afiliados</h2>
          <p>
            Utilizamos almacenamiento local técnico (por ejemplo, para recordar tu tienda preferida entre Amazon España y Amazon USA/Latinoamérica) y servicios de terceros como Google AdSense, que pueden emplear cookies para mostrar anuncios relevantes conforme a la configuración de consentimiento de tu navegador. Al hacer clic en enlaces hacia Amazon.es o Amazon.com, Amazon aplica sus propias políticas de cookies para atribuir la referencia de afiliado.
          </p>
          <h2 className="text-xl font-black text-[#100d0c] pt-2">3. Derechos del usuario</h2>
          <p>
            Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta registrada escribiendo a{" "}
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
