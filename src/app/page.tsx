import Link from "next/link";

export default function Inicio() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-4xl font-bold text-surco">Del surco a su mesa</h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-stone-600">
        Productores locales publican lo que cosechan. Compradores de la región lo encuentran y
        hacen su pedido directo, sin intermediarios.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/catalogo" className="rounded bg-surco px-5 py-2 text-white">
          Ver productos
        </Link>
        <Link href="/registro" className="rounded border border-surco px-5 py-2 text-surco">
          Soy productor
        </Link>
      </div>
    </section>
  );
}
