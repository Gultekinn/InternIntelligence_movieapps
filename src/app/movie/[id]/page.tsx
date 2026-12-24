import View from "@/components/TitleDetails";

export default function Page() {
  return <View/>;
}

import { detailMeta, type DetailProps } from "../../seo";

export function generateMetadata(props: DetailProps) {
  return detailMeta("movie", props);
}
