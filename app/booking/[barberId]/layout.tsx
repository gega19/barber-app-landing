import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Reserva tu cita | Bartop",
  robots: { index: false, follow: true },
};
export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
