import type { BookDetail } from "@/lib/api/book";

import { plainText } from "../lib/plain-text";

/** schema.org Product data: lets search engines show price and stock in results. */
export function BookJsonLd({ book }: { book: BookDetail }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: book.title,
    description: plainText(book.description) || undefined,
    image: book.imageUrls,
    offers: {
      "@type": "Offer",
      price: book.discountedPrice ?? book.price,
      priceCurrency: "VND",
      availability: `https://schema.org/${book.stock > 0 ? "InStock" : "OutOfStock"}`,
      seller: { "@type": "Organization", name: book.shop.name },
    },
  };

  return (
    <script
      type="application/ld+json"
      // escape "<" so seller text can never close the script tag
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
