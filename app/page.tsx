import { redirect } from "next/navigation";

export default function Home() {
  // Backend is the new default landing route (PRD §7.2/§9.2) — every other
  // page is meaningless without a connected backend first.
  redirect("/backend");
}
