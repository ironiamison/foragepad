import { redirect } from "next/navigation";

/** Printr uses /print for launch — redirect for parity. */
export default function PrintRedirect() {
  redirect("/launch");
}
