import View from "@/components/TitleDetails";

export default function Page() {
  return <View tv/>;
}

import { detailMeta, type DetailProps } from "../../seo";

export function generateMetadata(props: DetailProps) {
  return detailMeta("tv", props);
}
