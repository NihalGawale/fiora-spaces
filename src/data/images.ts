/**
 * Single source of truth for every image on the site.
 *
 * To swap a placeholder for real photography: drop the new file into the same
 * public/images/<folder>/ and either keep the filename, or update `src` (and the
 * width/height, which are only used to reserve space and avoid layout shift).
 *
 * `label` is shown as the caption chip. While imagery is illustrative it is one of
 * "Design Concept" · "Material Study" · "Spatial Exploration" — never present
 * these as completed client work.
 */
export type ImageLabel = "Design Concept" | "Material Study" | "Spatial Exploration" | "Completed Project";

export interface ImageAsset {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Short caption, 1–4 words */
  caption: string;
  label: ImageLabel;
  /** Dominant colour, painted behind the image while it loads */
  tone: string;
}

const L = { width: 2400, height: 1600 } as const; // landscape 3:2
const P = { width: 1600, height: 2000 } as const; // portrait 4:5

export const images = {
  entrance: {
    id: "entrance-living",
    src: "/images/hero/hero1.jpeg",
    alt: "A spacious living room with cream sofas around a low walnut table, a panelled timber wall, a wooden staircase and glass doors opening to a planted courtyard.",
    width: 2688, height: 1536,
    caption: "Living room study", label: "Design Concept", tone: "#cdbca3",
  },

  /* ── Living spaces ─────────────────────────────────────────── */
  livingThreshold: {
    id: "living-lounge", src: "/images/residential/living-lounge-4k.jpeg",
    alt: "A bright family lounge with a grey corner sofa, a patterned rug and an orange pouf, a sculptural pendant light and tall windows onto greenery.",
    width: 3840, height: 2560, caption: "Lounge", label: "Design Concept", tone: "#c9b9a2",
  },
  living1: {
    id: "living-room-01", src: "/images/residential/living-room-4k.jpeg",
    alt: "A bright living room with a curved cream bouclé sofa, a stone coffee table, a velvet olive armchair, glass pendant lights and tall windows over a city skyline.",
    width: 2944, height: 3684, caption: "Living room", label: "Design Concept", tone: "#dcc9a8",
  },
  bedroom1: {
    id: "bedroom-01", src: "/images/residential/bedroom-01.webp",
    alt: "A calm bedroom with a slatted timber headboard wall, an olive bed throw and daylight from a side window.",
    ...P, caption: "Bedroom", label: "Design Concept", tone: "#d9c6a2",
  },
  kitchen1: {
    id: "kitchen-01", src: "/images/residential/kitchen-01.webp",
    alt: "A kitchen with warm timber cabinetry, a stone-topped island and olive stools beneath pendant lights.",
    ...P, caption: "Kitchen", label: "Design Concept", tone: "#d8c8a6",
  },
  niche1: {
    id: "shelving-niche-01", src: "/images/residential/shelving-niche-01.webp",
    alt: "A timber shelving niche with ceramics, stacked books and a small arched artwork, lit from above.",
    ...P, caption: "Shelving detail", label: "Design Concept", tone: "#d9c29c",
  },

  /* ── Working spaces ────────────────────────────────────────── */
  workingThreshold: {
    id: "meeting-room-01", src: "/images/commercial/meeting-room-01.webp",
    alt: "A meeting room with a long table, olive chairs, a timber slat wall and a full-length window on one side.",
    ...L, caption: "Meeting room", label: "Design Concept", tone: "#cdb68f",
  },
  reception1: {
    id: "reception-01", src: "/images/commercial/reception-01.webp",
    alt: "An office reception with a timber-fronted desk, a slatted feature wall and a small lounge corner.",
    ...L, caption: "Reception", label: "Design Concept", tone: "#d8cbb2",
  },
  workspace1: {
    id: "open-workspace-01", src: "/images/commercial/open-workspace-01.webp",
    alt: "An open workspace with rows of desks, timber partitions, pendant lights and a bright window wall.",
    ...L, caption: "Collaborative workspace", label: "Design Concept", tone: "#d6c19b",
  },
  office1: {
    id: "private-office-01", src: "/images/commercial/private-office-01.webp",
    alt: "A private office with a walnut desk, built-in timber shelving and an arched window.",
    ...P, caption: "Private office", label: "Design Concept", tone: "#d9c6a0",
  },
  lounge1: {
    id: "collaboration-lounge-01", src: "/images/commercial/collaboration-lounge-01.webp",
    alt: "A collaboration lounge with an olive feature wall, a yellow banquette and low timber tables.",
    ...P, caption: "Collaboration lounge", label: "Design Concept", tone: "#cdbf9c",
  },

  /* ── Materials & details ───────────────────────────────────── */
  materialsThreshold: {
    id: "oak-planks-01", src: "/images/materials/oak-planks-01.webp",
    alt: "Close view of oak flooring planks with warm, flowing grain and tight joints.",
    ...L, caption: "Oak flooring", label: "Material Study", tone: "#bf9460",
  },
  chevron1: {
    id: "chevron-01", src: "/images/materials/herringbone-01.webp",
    alt: "Engineered wood laid in a chevron pattern in warm honey tones.",
    ...P, caption: "Engineered wood · chevron", label: "Material Study", tone: "#c49863",
  },
  stone1: {
    id: "stone-01", src: "/images/materials/stone-01.webp",
    alt: "Two book-matched slabs of pale natural stone with soft grey veining.",
    ...L, caption: "Natural stone", label: "Material Study", tone: "#e0d6c3",
  },
  linen1: {
    id: "linen-weave-01", src: "/images/materials/linen-weave-01.webp",
    alt: "A folded linen weave in oatmeal with an olive fabric edge.",
    ...P, caption: "Linen & wool", label: "Material Study", tone: "#d3c3a3",
  },
  joinery1: {
    id: "fluted-joinery-01", src: "/images/materials/fluted-joinery-01.webp",
    alt: "Fluted timber joinery with a recessed light line, a brass pull and small objects on a ledge.",
    ...P, caption: "Custom joinery", label: "Material Study", tone: "#b08454",
  },
  brass1: {
    id: "brass-lighting-01", src: "/images/materials/brass-lighting-01.webp",
    alt: "Three brass globe pendant lights glowing against a fluted timber wall.",
    ...L, caption: "Brass lighting", label: "Material Study", tone: "#c9b58c",
  },

  /* ── Design explorations ───────────────────────────────────── */
  radial1: {
    id: "radial-study-01", src: "/images/concepts/radial-study-01.webp",
    alt: "A radial arrangement of dots following the golden angle, in olive, sand and sunflower yellow.",
    ...P, caption: "Radial order", label: "Spatial Exploration", tone: "#ece3d0",
  },
  section1: {
    id: "section-study-01", src: "/images/concepts/section-study-01.webp",
    alt: "A line drawing of a building section with a stair, two openings and a low winter sun angle.",
    ...L, caption: "Section A–A", label: "Spatial Exploration", tone: "#e9dfcd",
  },
  arch1: {
    id: "arch-elevation-01", src: "/images/concepts/arch-elevation-01.webp",
    alt: "An elevation drawing of four arched openings of different widths, two filled in olive and yellow.",
    ...P, caption: "Arch elevation", label: "Design Concept", tone: "#e9dfcd",
  },
  plan1: {
    id: "plan-study-01", src: "/images/concepts/plan-study-01.webp",
    alt: "A simple floor plan study with three rooms, furniture blocks and a radial dot motif.",
    ...L, caption: "Plan study", label: "Design Concept", tone: "#e9dfcd",
  },
  board1: {
    id: "material-board-01", src: "/images/concepts/material-board-01.webp",
    alt: "A material board of oak, stone, linen, olive wool and brass swatches beside a small floor plan.",
    ...L, caption: "Material board", label: "Material Study", tone: "#e9dfcd",
  },

  /* ── About & contact ───────────────────────────────────────── */
  about: {
    id: "about-reading-corner-01", src: "/images/brand/about-reading-corner-01.webp",
    alt: "A quiet reading corner with an arched window, two armchairs, a round table and a floor lamp.",
    ...P, caption: "Reading corner", label: "Design Concept", tone: "#dcc9a5",
  },
  contact: {
    id: "contact-hall-01", src: "/images/brand/contact-hall-01.webp",
    alt: "A long, sunlit hall lined with glowing arched openings, a timber floor and a single pendant light.",
    width: 2400, height: 1500,
    caption: "Hall study", label: "Design Concept", tone: "#e3d2b0",
  },
} satisfies Record<string, ImageAsset>;
