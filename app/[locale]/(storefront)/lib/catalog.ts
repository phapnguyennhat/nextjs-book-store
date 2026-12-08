// shortcut: illustrative stores for the home page (captioned on screen); replace with the shops API.

// Genre keys of the illustrative stores below (Home.category.* labels); the genre sheet itself comes from the API.
export type CategorySlug =
  | "literature"
  | "manga"
  | "children"
  | "history"
  | "science"
  | "business"
  | "selfhelp"
  | "secondhand";

export const stores = [
  {
    code: "TH-0142",
    name: "Hiệu sách Gác Xép",
    genre: "literature",
    city: "Hà Nội",
    tone: "bg-teal text-white",
    verifiedOn: "03.2026",
  },
  {
    code: "TH-0311",
    name: "Kệ Truyện Tranh",
    genre: "manga",
    city: "TP.HCM",
    tone: "bg-dusk text-white",
    verifiedOn: "08.2026",
  },
  {
    code: "TH-0388",
    name: "Sách Bến Thuyền",
    genre: "history",
    city: "Đà Nẵng",
    tone: "bg-ember text-night",
    verifiedOn: "09.2026",
  },
  {
    code: "TH-0415",
    name: "Tiệm Sách Mưa",
    genre: "children",
    city: "Đà Lạt",
    tone: "bg-teal text-white",
    verifiedOn: "10.2026",
  },
] as const satisfies readonly {
  code: string;
  name: string;
  genre: CategorySlug;
  city: string;
  tone: string;
  verifiedOn: string;
}[];
