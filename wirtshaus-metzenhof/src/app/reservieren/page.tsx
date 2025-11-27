import type { Metadata } from "next";
import { ReservationFlow } from "@/components/reservation/ReservationFlow";

export const metadata: Metadata = {
  title: "Reservieren | Wirtshaus Metzenhof",
  description: "Tisch im Wirtshaus Metzenhof online reservieren.",
};

export default function ReservierenPage() {
  return <ReservationFlow />;
}
