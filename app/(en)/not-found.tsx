import SiteFrame from "@/components/layout/SiteFrame";
import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function NotFound() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <NotFoundContent locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}
