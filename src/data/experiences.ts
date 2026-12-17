import { images, type ImageAsset } from "./images";

export interface Chapter {
  id: string;
  /** Shown in navigation and progress rail */
  nav: string;
}

/** Order here is the order of the journey. (Design Explorations is not shown at present, so it has no chapter.) */
export const chapters: Chapter[] = [
  { id: "entrance", nav: "Entrance" },
  { id: "living", nav: "Living Spaces" },
  { id: "working", nav: "Working Spaces" },
  { id: "materials", nav: "Materials" },
  { id: "about", nav: "About" },
  { id: "contact", nav: "Contact" },
];

export const entrance = {
  discipline: "Interior design studio · Nagpur",
  headline: "Spaces shape the way we feel.",
  enter: "Enter experience",
};

export const living = {
  id: "living",
  number: "01",
  label: "Living Spaces",
  eyebrow: "Residential Interiors",
  headline: "Spaces for the way you live.",
  line: "Homes planned around daily life — light, storage and materials that feel good to live with.",
  threshold: images.livingThreshold,
  items: [images.living1, images.bedroom1, images.kitchen1, images.niche1] as ImageAsset[],
};

export const working = {
  id: "working",
  number: "02",
  label: "Working Spaces",
  eyebrow: "Corporate & Commercial Interiors",
  headline: "Places where ideas take shape.",
  line: "Offices and commercial interiors that work hard and still feel welcoming.",
  threshold: images.workingThreshold,
  items: [images.reception1, images.workspace1, images.office1, images.lounge1] as ImageAsset[],
};

export const materials = {
  id: "materials",
  number: "03",
  label: "Materials & Details",
  eyebrow: "Wooden flooring · Stone · Joinery",
  headline: "Every detail has a place.",
  line: "Wooden flooring, natural stone, joinery and finishes — chosen to age well.",
  threshold: images.materialsThreshold,
  items: [images.chevron1, images.stone1, images.linen1, images.joinery1, images.brass1] as ImageAsset[],
};

/** Not currently shown (see Exhibition.tsx). */
export const explorationsCopy = {
  id: "explorations",
  number: "04",
  label: "Design Explorations",
  headline: "Ideas, drawn before they are built.",
  note: "Design concepts, material studies and spatial explorations from the studio. None of these are completed client projects.",
};

export const about = {
  id: "about",
  number: "04",
  label: "About Fiora Spaces",
  headline: "We believe a space should feel right for the people who use it.",
  body: "Whether it’s a home or a workplace, every space has its own story. We bring together thoughtful design, materials and execution to create environments that feel personal, functional and considered.",
  image: images.about,
};

export const contact = {
  id: "contact",
  number: "05",
  label: "Contact",
  headline: "Have a space in mind?",
  body: "We’d love to hear about it.",
  image: images.contact,
};
