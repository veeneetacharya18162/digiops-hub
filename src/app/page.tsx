import { redirect } from "next/navigation";

export default function Home() {
  // Unconditionally instantly redirect all root traffic exactly into the GxP Command Center
  redirect("/dashboard");
}
