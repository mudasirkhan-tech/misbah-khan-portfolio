import { redirect } from "next/navigation";

/** The old "Who’s watching?" gate is gone. The site now opens straight on /home, where the cinematic intro plays. */
export default function RootPage() {
  redirect("/home");
}
