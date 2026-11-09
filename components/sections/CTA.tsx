import Link from "next/link";
import PointerSpotlight from "@/components/motion/PointerSpotlight";
import { ArrowUpRight } from "lucide-react";

export default function CTA() {
  return (
    <section
      id="for-professionals"
      className="professional-invitation spotlight-section"
    >
      <PointerSpotlight image="https://images.unsplash.com/photo-1503951914875-452162b0f3f1" />
      <div>
        <p>PARA QUIENES DOMINAN EL OFICIO</p>
        <h2>
          Tu trabajo habla.
          <br />
          <em>Dale su lugar.</em>
        </h2>
      </div>
      <div>
        <p className="professional-description">
          Un espacio para mostrar tus mejores cortes, organizar tu agenda y
          recibir a tus próximos clientes.
        </p>
        <Link href="/download">
          Forma parte de Bartop <ArrowUpRight size={18} />
        </Link>
        <div className="professional-services">
          <span>PORTAFOLIO</span>
          <span>AGENDA</span>
          <span>RESERVAS</span>
        </div>
      </div>
    </section>
  );
}
