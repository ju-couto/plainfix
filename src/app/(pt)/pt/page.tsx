import { Home } from "@/components/home";
import { pageMetadata } from "@/i18n/metadata";

export const metadata = pageMetadata("pt-BR");

export default function Page() {
  return <Home locale="pt-BR" />;
}
