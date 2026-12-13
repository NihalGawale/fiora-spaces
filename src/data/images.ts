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
    id: "bedroom-01", src: "/images/residential/bedroom.jpeg",
    alt: "A calm bedroom with a slatted timber headboard wall, an olive bed throw and daylight from a side window.",
    ...P, caption: "Bedroom", label: "Design Concept", tone: "#d9c6a2",
  },
  kitchen1: {
    id: "kitchen-01", src: "/images/residential/kitchen.jpeg",
    alt: "A kitchen with warm timber cabinetry, a stone-topped island and olive stools beneath pendant lights.",
    ...P, caption: "Kitchen", label: "Design Concept", tone: "#d8c8a6",
  },
  niche1: {
    id: "shelving-niche-01", src: "/images/residential/shelf-decor.jpeg",
    alt: "A timber shelving niche with ceramics, stacked books and a small arched artwork, lit from above.",
    ...P, caption: "Shelving detail", label: "Design Concept", tone: "#d9c29c",
  },

  /* ── Working spaces ────────────────────────────────────────── */
  workingThreshold: {
    id: "meeting-room-01", src: "/images/commercial/commercial-interiors-4k.jpeg",
    alt: "A boardroom with a long walnut table, black leather chairs, a timber feature wall with a wall-mounted display and glass-walled city views.",
    width: 3840, height: 2160, caption: "Meeting room", label: "Design Concept", tone: "#cdb68f",
  },
  reception1: {
    id: "reception-01", src: "/images/commercial/reception-4k.jpeg",
    alt: "An office reception with a speckled stone-fronted desk, a matching feature wall lit by black pendant lights, timber wall panels and polished marble flooring.",
    width: 2944, height: 2944, caption: "Reception", label: "Design Concept", tone: "#d8cbb2",
  },
  workspace1: {
    id: "open-workspace-01", src: "/images/commercial/collaborative-workspace-clean-4k.jpeg",
    alt: "An open-plan office with rows of timber-topped desks and grey privacy screens, white mesh chairs, long linear lights and an exposed concrete ceiling and columns.",
    width: 2944, height: 2090, caption: "Collaborative workspace", label: "Design Concept", tone: "#d6c19b",
  },
  office1: {
    id: "private-office-01", src: "/images/commercial/private-office-4k.jpeg",
    alt: "A private office behind a glass partition, with a walnut desk and beige chairs, warm-lit built-in shelving, a looped ceiling light and a lounge armchair.",
    width: 2944, height: 3924, caption: "Private office", label: "Design Concept", tone: "#d9c6a0",
  },
  lounge1: {
    id: "collaboration-lounge-01", src: "/images/commercial/collaboration-lounge-4k.jpeg",
    alt: "A collaboration lounge with a curved terracotta sofa and pouf, beige armchairs, a round timber table, overlapping coloured disc panels on the wall, black pendant lamps and tall plants.",
    width: 2944, height: 3784, caption: "Collaboration lounge", label: "Design Concept", tone: "#cdbf9c",
  },

  /* ── Materials & details ───────────────────────────────────── */
  materialsThreshold: {
    id: "wooden-flooring-01", src: "/images/materials/wooden-flooring-sharp-4k.jpeg",
    alt: "A glossy walnut-toned timber floor laid in a mitred, star-like parquet pattern beside a white wall with a pale skirting board and a small timber side table.",
    width: 3840, height: 3840, caption: "Wooden flooring", label: "Material Study", tone: "#bf9460",
  },
  chevron1: {
    id: "chevron-01", src: "/images/materials/wooden-chevron.jpeg",
    alt: "Engineered wood laid in a chevron pattern in warm honey tones.",
    ...P, caption: "Engineered wood · chevron", label: "Material Study", tone: "#c49863",
  },
  stone1: {
    id: "stone-01", src: "/images/materials/natural-stone.jpeg",
    alt: "Two book-matched slabs of pale natural stone with soft grey veining.",
    ...L, caption: "Natural stone", label: "Material Study", tone: "#e0d6c3",
  },
  linen1: {
    id: "linen-weave-01", src: "/images/materials/linen-weave-01.webp",
    alt: "A folded linen weave in oatmeal with an olive fabric edge.",
    ...P, caption: "Linen & wool", label: "Material Study", tone: "#d3c3a3",
  },
  joinery1: {
    id: "fluted-joinery-01", src: "/images/materials/joinery.jpeg",
    alt: "Fluted timber joinery with a recessed light line, a brass pull and small objects on a ledge.",
    ...P, caption: "Custom joinery", label: "Material Study", tone: "#b08454",
  },
  brass1: {
    id: "brass-lighting-01", src: "/images/materials/brass-lighting-4k.jpeg",
    alt: "Three brass and amber-glass pendant lights hanging above a dining table, against a plain cream wall, with a small vase and a bowl below.",
    width: 2560, height: 2736, caption: "Brass lighting", label: "Material Study", tone: "#c9b58c",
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
    id: "about-reading-corner-01", src: "/images/brand/reading-corner.jpeg",
    alt: "A quiet reading corner with an arched window, two armchairs, a round table and a floor lamp.",
    ...P, caption: "Reading corner", label: "Design Concept", tone: "#dcc9a5",
  },
  contact: {
    id: "contact-hall-01", src: "/images/brand/contact-hall-4k.jpeg",
    alt: "A bright lounge with a curved olive-green sofa, two terracotta swivel chairs, a round marble coffee table, abstract framed prints, a large leafy plant, sheer curtains and a polished marble floor.",
    width: 3840, height: 2160,
    caption: "Hall study", label: "Design Concept", tone: "#e3d2b0",
  },
} satisfies Record<string, ImageAsset>;
