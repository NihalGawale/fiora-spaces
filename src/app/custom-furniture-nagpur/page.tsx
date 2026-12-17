import { services } from "@/data/services";
import { pageMetadata } from "@/lib/seo";
import { ServicePage } from "@/components/content/ServicePage";

const data = services["custom-furniture-nagpur"];

export const metadata = pageMetadata({ title: data.metaTitle, description: data.description, path: data.path });

export default function Page() {
  return <ServicePage data={data} />;
}
