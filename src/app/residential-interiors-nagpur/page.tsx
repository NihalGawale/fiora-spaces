import { services } from "@/data/services";
import { pageMetadata } from "@/lib/seo";
import { ServicePage } from "@/components/content/ServicePage";

const data = services["residential-interiors-nagpur"];

export const metadata = pageMetadata({ title: data.metaTitle, description: data.description, path: data.path });

export default function Page() {
  return <ServicePage data={data} />;
}
