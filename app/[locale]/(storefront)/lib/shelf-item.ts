import { cn } from "@/lib/utils";

import { carouselItem } from "../components/home-carousel";

/** A shelf card's width: just over two on phones, three on tablets, six from lg ((100% - 5 gaps of 1.5rem) / 6). */
export const shelfItem = cn(
  carouselItem,
  "basis-[44%] sm:basis-[29%] lg:basis-[calc((100%-7.5rem)/6)]",
);
