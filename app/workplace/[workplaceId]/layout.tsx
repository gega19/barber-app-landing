import type { Metadata } from "next";
import { API_BASE_URL } from "@/lib/api";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ workplaceId: string }>;
}): Promise<Metadata> {
  const { workplaceId } = await params;
  try {
    const response = await fetch(
      `${API_BASE_URL}/workplaces/public/${encodeURIComponent(workplaceId)}`,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) },
    );
    if (!response.ok) throw new Error("Workplace unavailable");
    const { data } = await response.json();
    const title = `${data.name} | Bartop`;
    const description = `Conoce al equipo de ${data.name}${data.city ? ` en ${data.city}` : ""}, consulta servicios y reserva tu cita.`;
    return {
      title,
      description,
      alternates: {
        canonical: `/workplace/${encodeURIComponent(workplaceId)}`,
      },
      openGraph: { title, description },
    };
  } catch {
    return { title: "Barbería | Bartop", robots: { index: false } };
  }
}
export default function WorkplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
