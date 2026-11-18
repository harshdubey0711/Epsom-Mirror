import { HomePage } from "@/components/home/HomePage";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Epsom Wellness & Longevity - Premier Wellness Center in Mumbai",
  description:
    "Mumbai's premier cryotherapy & wellness center. Advanced recovery, IV drip therapy, biohacking, luxury spa & aesthetic treatments across Santacruz, Borivali & Andheri.",
  path: "/",
}); 

export default function Page() {
  return <HomePage/>
}
