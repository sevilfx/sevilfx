import { getCurrentUser } from "@/lib/auth";
import Landing from "@/components/landing";
import "./hero.css";
import "./home.css";

export default async function HomePage() {
  const user = await getCurrentUser();
  return <Landing signedIn={!!user} />;
}
