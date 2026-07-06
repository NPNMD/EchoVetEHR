import { EchoVetDashboard } from "@/components/EchoVetDashboard";
import { fetchOpenVpmSnapshot } from "@/lib/openvpmClient";

export default async function Home() {
  const snapshot = await fetchOpenVpmSnapshot({
    baseUrl: process.env.OPENVPM_BASE_URL,
    apiKey: process.env.OPENVPM_API_KEY,
    sessionCookie: process.env.OPENVPM_SESSION_COOKIE,
  });

  return <EchoVetDashboard snapshot={snapshot} />;
}
