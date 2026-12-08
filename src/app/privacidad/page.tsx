// Aviso de privacidad integral (Ley Federal de Protección de Datos Personales en Posesión de los Particulares)
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Aviso de privacidad · Del surco a su mesa" };

const ACTUALIZADO = "8 de diciembre de 2026";

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold text-tierra">{titulo}</h2>
      <div className="space-y-2 leading-relaxed text-stone-700">{children}</div>
    </section>
  );
}

export default function AvisoPrivacidad() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200 sm:p-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-tierra">Aviso de privacidad</h1>
        <p className="text-sm text-stone-500">Última actualización: {ACTUALIZADO}</p>
      </header>

      <Seccion titulo="1. ¿Quién es responsable de tus datos?">
        <p>
          El equipo del proyecto <strong>Del Surco a su Mesa</strong>, estudiantes de la Universidad Mexiquense del
          Bicentenario, Unidad de Estudios Superiores Almoloya de Alquisiras, Estado de México, es responsable del
          tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión
          de los Particulares.
        </p>
        <p>
          Esta plataforma es un <strong>prototipo académico</strong> desarrollado para el Hackathon Alquicolibrí UMB
          2026; la información publicada es de prueba.
        </p>
      </Seccion>

      <Seccion titulo="2. ¿Qué datos recabamos?">
        <ul className="list-disc space-y-1 pl-6">
          <li>Nombre.</li>
          <li>Correo electrónico y contraseña (la contraseña se guarda cifrada; nadie del equipo puede verla).</li>
          <li>Número de WhatsApp (opcional).</li>
          <li>Municipio.</li>
          <li>Tipo de cuenta: productor o comprador.</li>
          <li>Si eres productor: los productos que publicas, sus fotos, precios y disponibilidad.</li>
          <li>Las solicitudes de pedido que envías o recibes y, si pagas en línea, el estado del pago.</li>
        </ul>
        <p>
          <strong>No recabamos datos sensibles</strong> (salud, religión, origen étnico, etc.). Los datos de tu tarjeta
          los recibe directamente Mercado Pago; nosotros no los vemos ni los guardamos.
        </p>
      </Seccion>

      <Seccion titulo="3. ¿Para qué usamos tus datos?">
        <ul className="list-disc space-y-1 pl-6">
          <li>Crear tu cuenta y permitirte iniciar sesión.</li>
          <li>Mostrar tus productos en el catálogo (si eres productor).</li>
          <li>Permitir que productor y comprador se contacten y den seguimiento a una solicitud.</li>
          <li>Confirmar los pagos hechos en línea.</li>
        </ul>
        <p>No usamos tus datos para publicidad ni los vendemos.</p>
      </Seccion>

      <Seccion titulo="4. ¿Quién puede ver tus datos?">
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong>Si eres productor:</strong> tu nombre, municipio y WhatsApp se muestran en tus productos, para que
            los compradores te contacten.
          </li>
          <li>
            <strong>Si eres comprador:</strong> tus datos solo los ve el productor al que le envías una solicitud.
          </li>
          <li>Tu correo solo lo ves tú.</li>
        </ul>
        <p>
          Tus datos se guardan en servicios en la nube que usamos para operar la plataforma: Supabase (base de datos,
          cuentas y fotos), Vercel (hospedaje) y Mercado Pago (pagos en línea). No los compartimos con nadie más,
          salvo que una autoridad lo requiera conforme a la ley.
        </p>
      </Seccion>

      <Seccion titulo="5. ¿Cómo protegemos tus datos?">
        <ul className="list-disc space-y-1 pl-6">
          <li>Conexión cifrada (https) en todo el sitio.</li>
          <li>Reglas en la base de datos para que cada persona solo vea y modifique lo que le corresponde.</li>
          <li>Para cambiar tu correo o contraseña se pide tu contraseña actual.</li>
          <li>Solo pedimos los datos necesarios.</li>
        </ul>
      </Seccion>

      <Seccion titulo="6. Tus derechos (ARCO)">
        <p>
          Puedes <strong>Acceder</strong> a tus datos, <strong>Rectificarlos</strong>, <strong>Cancelarlos</strong> u{" "}
          <strong>Oponerte</strong> a su uso, así como revocar tu consentimiento. Puedes ver y corregir tu nombre,
          WhatsApp, municipio, correo y contraseña en <a href="/perfil" className="font-semibold text-surco underline">Mi perfil</a>.
        </p>
        <p>
          Para borrar tu cuenta o ejercer cualquier otro derecho, escríbenos desde el repositorio del proyecto en{" "}
          <a
            href="https://github.com/nast2304/del-surco-a-su-mesa/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-surco underline"
          >
            GitHub
          </a>{" "}
          o comunícate con el equipo a través de la UMB Almoloya de Alquisiras. Te responderemos en un plazo máximo de
          20 días hábiles.
        </p>
      </Seccion>

      <Seccion titulo="7. Cambios a este aviso">
        <p>Si cambiamos este aviso, publicaremos la nueva versión en esta misma página con su fecha de actualización.</p>
      </Seccion>
    </article>
  );
}
