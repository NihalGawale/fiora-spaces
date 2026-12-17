import { images, type ImageAsset } from "./images";
import type { ProjectType } from "./site";

/**
 * SERVICE PAGES — content source of truth.
 *
 * Every statement here is either a fact confirmed by the owner (the services offered, Nagpur as
 * the base and the only service area, wooden flooring supply AND
 * installation) or general design guidance that is true for any project. Nothing here claims
 * completed projects, clients, years of experience, prices, brands, product specifications,
 * manufacturing or technical trades (MEP, HVAC, fire safety). Images are design concepts and
 * material studies and are captioned as such.
 *
 * Statements the owner should confirm before launch are listed in SEO_KEYWORD_STRATEGY.md
 * ("Owner review before launch").
 */

export type ServiceSlug = "interior-designers-nagpur" | "residential-interiors-nagpur" | "office-interiors-nagpur" | "wooden-flooring-nagpur" | "custom-furniture-nagpur";

/** A paragraph: plain text, or text with inline links. */
export type Rich = string | (string | { href: string; text: string })[];

export interface ServiceSection {
  id: string;
  heading: string;
  body?: Rich[];
  points?: { title?: string; text: Rich }[];
  steps?: { title: string; text: string }[];
  subsections?: { heading: string; body: Rich }[];
  note?: Rich;
  link?: { href: ServicePath; text: string };
  image?: ImageAsset;
}

export interface ServicePageData {
  slug: ServiceSlug;
  path: ServicePath;
  /** Short label for navigation and the footer */
  navLabel: string;
  /** <title> without the " | Fiora Spaces" suffix */
  metaTitle: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: Rich[];
  heroImage: ImageAsset;
  /** Pre-selects the project type in the enquiry form */
  projectType?: ProjectType;
  schema: { name: string; serviceType: string };
  sections: ServiceSection[];
  faqs: { q: string; a: Rich }[];
  related: ServiceSlug[];
  /** One line for the related-services list on other pages */
  summary: string;
  /** When the page's content last genuinely changed (sitemap lastModified) */
  updated: string;
}

type ServicePath = `/${ServiceSlug}`;

const P = {
  hub: "/interior-designers-nagpur",
  residential: "/residential-interiors-nagpur",
  office: "/office-interiors-nagpur",
  flooring: "/wooden-flooring-nagpur",
  furniture: "/custom-furniture-nagpur",
} as const satisfies Record<string, ServicePath>;

const hub: ServicePageData = {
  slug: "interior-designers-nagpur",
  path: P.hub,
  navLabel: "Interior design in Nagpur",
  metaTitle: "Interior Designers in Nagpur",
  description:
    "Fiora Spaces is an interior design studio in Nagpur for homes and workplaces: residential and office interiors, wooden flooring, custom furniture and wardrobes.",
  eyebrow: "Interior design studio · Nagpur",
  h1: "Interior Designers in Nagpur",
  intro: [
    "Fiora Spaces is an interior design studio based in Nagpur. We design homes and workplaces around the people who use them — how light moves through a room, where things are kept, and which materials feel good underfoot and to the touch.",
    "We work across Nagpur on residential interiors, corporate and commercial interiors, wooden flooring and custom furniture, so one studio can look after a space as a whole rather than room by room.",
  ],
  heroImage: images.contact,
  schema: { name: "Interior design services in Nagpur", serviceType: "Interior design" },
  summary: "Our studio, how we approach a space, and everything we design.",
  sections: [
    {
      id: "approach",
      heading: "How we approach a space",
      body: [
        "Good interiors start with questions rather than a mood board. Who lives or works here? What happens in this room at eight in the morning, and at eight at night? What needs to be stored out of sight, and what deserves to be on show?",
        "From there we plan the layout, then the materials, light and furniture that make it feel complete. The aim is a space that looks considered on the first day and still works well years later — not a style that dates quickly.",
      ],
    },
    {
      id: "residential",
      heading: "Residential interiors",
      body: [
        "We design 2 BHK and 3 BHK apartments, villas and individual rooms: living and dining areas, bedrooms, kitchens and the storage that keeps a home calm. Every plan starts with daily routines — who needs quiet, where the family gathers, what comes in through the front door — and builds the interior around them.",
      ],
      link: { href: P.residential, text: "Residential interior design in Nagpur" },
      image: images.living1,
    },
    {
      id: "commercial",
      heading: "Corporate and commercial interiors",
      body: [
        "Offices and commercial spaces have to work hard: for the people who spend their day there, for visitors forming a first impression, and for a business that may grow or change. We plan reception areas, open workspaces, meeting rooms and private offices so each supports the work that happens in it, and the whole space still feels welcoming.",
      ],
      link: { href: P.office, text: "Office and commercial interior design" },
      image: images.workingThreshold,
    },
    {
      id: "flooring",
      heading: "Wooden flooring, supplied and installed",
      body: [
        "Floors are the surface you touch most, and they set the tone for everything above them. Fiora Spaces supplies and installs wooden flooring for homes and workplaces, so the floor is chosen as part of the interior rather than as an afterthought — matched to the room’s use, its light and its furniture.",
      ],
      link: { href: P.flooring, text: "Wooden flooring supply and installation" },
      image: images.materialsThreshold,
    },
    {
      id: "furniture",
      heading: "Custom furniture and modular wardrobes",
      body: [
        "Ready-made furniture rarely fits a room exactly. We provide custom furniture and modular wardrobes planned for the space — the right depth for a corridor, storage that reaches the ceiling, a desk that fits an awkward corner — finished to sit comfortably with the rest of the interior.",
      ],
      link: { href: P.furniture, text: "Custom furniture and wardrobes" },
      image: images.joinery1,
    },
    {
      id: "process",
      heading: "How a project comes together",
      steps: [
        { title: "A first conversation", text: "Tell us about the space, what isn’t working and what you hope for. There’s no need to have everything decided." },
        { title: "Understanding the space", text: "We look at the layout, the light and how the space is used today, and agree on what the project should include." },
        { title: "Design direction", text: "Layout, materials, colours and furniture come together into one clear direction you can respond to." },
        { title: "Details and selections", text: "Finishes, flooring, lighting and custom pieces are refined and confirmed, so there are fewer surprises later." },
        { title: "Execution", text: "The design is carried through to the finished space." },
      ],
    },
    {
      id: "area",
      heading: "Where we work",
      body: [
        "We’re based in Nagpur, and Nagpur is where we work — with homeowners and businesses across the city. Keeping our work local lets us stay close to every project, from the first conversation to the finished space.",
      ],
    },
    {
      id: "prepare",
      heading: "What helps when you get in touch",
      body: ["You don’t need a finished brief. A few details help us understand the project and reply usefully:"],
      points: [
        { text: "The type of space and roughly how big it is — a 3 BHK apartment, a villa, an office floor." },
        { text: "Where it is, and whether it’s new, lived in or being renovated." },
        { text: "What you’d like us to look after: the whole interior, particular rooms, flooring or furniture." },
        { text: "Whether you have floor plans or photographs of the space — we’ll ask for them when we reply." },
        { text: "Your timeline, and any dates that matter." },
      ],
    },
  ],
  faqs: [
    { q: "Do you design both homes and offices?", a: "Yes. Fiora Spaces works on residential interiors — apartments, villas and individual rooms — and on corporate and commercial interiors such as offices and reception areas." },
    { q: "Can you look after flooring and furniture as well as the design?", a: "Yes. We supply and install wooden flooring and provide custom furniture and modular wardrobes, so they can be planned together with the rest of the interior." },
    { q: "Do you work outside Nagpur?", a: "Not at the moment. We’re based in Nagpur and currently take on projects within the city." },
    { q: "How much will my interior cost?", a: "It depends on the size of the space, how much of it is being designed, and the materials, finishes and furniture chosen. Rather than quote a figure without seeing the project, we’ll talk through these choices with you and explain how each affects the budget." },
  ],
  related: ["residential-interiors-nagpur", "office-interiors-nagpur", "wooden-flooring-nagpur", "custom-furniture-nagpur"],
  updated: "2026-12-16",
};

const residential: ServicePageData = {
  slug: "residential-interiors-nagpur",
  path: P.residential,
  navLabel: "Residential interiors",
  metaTitle: "Residential Interior Design in Nagpur",
  description:
    "Home interior design in Nagpur for 2 BHK and 3 BHK apartments and villas: living rooms, bedrooms, wardrobes, flooring and materials chosen for daily life.",
  eyebrow: "Residential interiors · Nagpur",
  h1: "Residential Interior Design in Nagpur",
  intro: [
    "A home has to do a lot. It needs room for mornings that start in a hurry and evenings that slow down, for guests and for privacy, for the things you use every day and the things you keep for years.",
    "Fiora Spaces designs residential interiors across Nagpur — from 2 BHK and 3 BHK apartments to villas — planning layout, storage, light and materials around the way you actually live.",
  ],
  heroImage: images.living1,
  projectType: "Residential Interior",
  schema: { name: "Residential interior design in Nagpur", serviceType: "Residential interior design" },
  summary: "Apartments, villas and individual rooms, planned around daily life.",
  sections: [
    {
      id: "approach",
      heading: "Designing around daily life",
      body: [
        "Before choosing a colour or a sofa, we look at routines. Where do shoes and bags land when you come home? Who works from home, and where? Does the family eat together at a table or around a kitchen counter? The answers shape the plan, and the plan shapes everything else.",
        "That’s why we treat a home as a whole. The wardrobe in a bedroom, the flooring that runs through the living room and the lighting over the dining table all affect each other, and work best when they’re designed together.",
      ],
    },
    {
      id: "apartments",
      heading: "2 BHK and 3 BHK apartments",
      subsections: [
        {
          heading: "2 BHK interiors",
          body: "In a two-bedroom home every square foot does more than one job. Planning focuses on keeping the living area open, building storage into walls and corners instead of adding free-standing pieces, and making the second bedroom flexible enough to be a guest room, a study or a child’s room as needs change.",
        },
        {
          heading: "3 BHK interiors",
          body: "A third bedroom brings room to separate activities — a quieter private wing, a dedicated study, or space for parents or guests. The challenge is keeping a larger home coherent, so materials, lighting and joinery are planned to flow from room to room rather than decided one room at a time.",
        },
      ],
      image: images.livingThreshold,
    },
    {
      id: "villas",
      heading: "Villa interiors",
      body: [
        "Villas bring more space, more light and often more than one floor, along with decisions about how indoor rooms meet terraces, gardens and stairs. We plan how the house moves from shared areas to private ones, how large rooms stay comfortable rather than echoing, and how a consistent palette of materials ties the levels together.",
      ],
    },
    {
      id: "rooms",
      heading: "Room by room",
      subsections: [
        { heading: "Living and dining", body: "The room where a household comes together. We plan seating around conversation and light, keep walkways clear, and give the television, books and display pieces a considered place so the room stays calm." },
        { heading: "Bedrooms", body: "Bedrooms should feel restful. That means thinking about where the bed sits in relation to windows and doors, soft and adjustable lighting, and wardrobes that hold what’s needed without dominating the room." },
        { heading: "Kitchen and dining", body: "The kitchen is planned as part of the home’s layout and material palette: how it connects to the dining area, where storage goes, and finishes that suit everyday cooking." },
        { heading: "Storage", body: "Most homes need more storage than they first appear to. Built-in units, wardrobes and shelving planned at the design stage hold far more — and look far tidier — than pieces added later." },
      ],
      image: images.bedroom1,
    },
    {
      id: "wardrobes",
      heading: "Wardrobes and custom furniture",
      body: [
        "Custom furniture and modular wardrobes are designed to fit the room exactly: floor to ceiling where the height allows, with internal layouts planned around what you actually own. Because they’re part of the same design, their finishes sit naturally with the flooring, walls and fabrics around them.",
      ],
      link: { href: P.furniture, text: "Custom furniture and modular wardrobes" },
      image: images.niche1,
    },
    {
      id: "materials",
      heading: "Choosing materials",
      body: [
        "Materials are where a design becomes something you can touch. We help you choose finishes for floors, walls, joinery and fabrics with a few questions in mind: how will it feel every day, how will it look in this light, and how will it wear with children, pets or heavy use?",
        "Wooden flooring is often at the centre of these choices. Because we supply and install it, the floor can be selected alongside the rest of the palette rather than separately.",
      ],
      link: { href: P.flooring, text: "Wooden flooring in Nagpur" },
      image: images.chevron1,
    },
    {
      id: "process",
      heading: "From first conversation to finished home",
      steps: [
        { title: "Listening", text: "We start with how you live now and what you want to change, along with the practical details: the size of the home, who lives there and when you’d like it ready." },
        { title: "Planning the layout", text: "Furniture, storage and movement through the home are worked out on plan first, because a good layout makes every later decision easier." },
        { title: "Developing the design", text: "Materials, colours, lighting and furniture are brought together so you can see how the rooms will feel." },
        { title: "Selecting and detailing", text: "Wardrobes, custom pieces, flooring and finishes are confirmed in detail." },
        { title: "Bringing it to life", text: "The design is executed so the finished home matches what was planned." },
      ],
    },
    {
      id: "cost",
      heading: "What shapes the cost of a home interior",
      body: ["We don’t publish fixed package prices, because two homes of the same size can need very different things. The main factors are:"],
      points: [
        { text: "The size of the home and how many rooms are included." },
        { text: "How much custom furniture and built-in storage the design needs." },
        { text: "The materials and finishes chosen — flooring, surfaces, hardware and fabrics vary widely." },
        { text: "Whether the home is new or being renovated, which affects the work needed before the interior can begin." },
      ],
      note: "Share your budget range when you get in touch, and we’ll explain how it can best be spent.",
    },
  ],
  faqs: [
    { q: "Do you design individual rooms, or only complete homes?", a: "Both. You can bring us a whole home or a single space, such as a living room, a bedroom or a set of wardrobes." },
    { q: "Can wooden flooring and wardrobes be part of a home interior?", a: "Yes. We supply and install wooden flooring and provide custom furniture and modular wardrobes, so they can be planned with the rest of the home." },
    { q: "How much does a 2 BHK or 3 BHK interior cost?", a: "It depends on the scope, the materials and the amount of custom furniture rather than the number of bedrooms alone — see the factors above. We’re happy to talk through a budget once we understand the home." },
  ],
  related: ["custom-furniture-nagpur", "wooden-flooring-nagpur", "interior-designers-nagpur"],
  updated: "2026-12-16",
};

const office: ServicePageData = {
  slug: "office-interiors-nagpur",
  path: P.office,
  navLabel: "Office & commercial interiors",
  metaTitle: "Office Interior Designers in Nagpur",
  description:
    "Office and commercial interior design in Nagpur by Fiora Spaces: workspace planning, reception areas, meeting rooms, private offices, materials and furniture.",
  eyebrow: "Corporate & commercial interiors · Nagpur",
  h1: "Office and Commercial Interior Design in Nagpur",
  intro: [
    "A workplace says something about a business before anyone speaks — to the team who arrive every morning, and to the clients and visitors who walk through the door.",
    "Fiora Spaces designs corporate offices and commercial interiors in Nagpur, planning layouts, materials, furniture and storage so a space works hard and still feels welcoming.",
  ],
  heroImage: images.workingThreshold,
  projectType: "Commercial Interior",
  schema: { name: "Office and commercial interior design in Nagpur", serviceType: "Commercial interior design" },
  summary: "Workspaces, reception areas and meeting rooms that work hard and feel welcoming.",
  sections: [
    {
      id: "planning",
      heading: "Planning the workspace",
      body: [
        "Office planning starts with how a team actually works. How many people are at their desks on a typical day? Which teams need to sit together? How much of the day is spent in meetings, on calls or in focused work?",
        "Answering these questions first means the layout can give each activity the right kind of space — open areas for working together, quieter places to concentrate, and clear routes between them — and leave room for the business to grow.",
      ],
    },
    {
      id: "layouts",
      heading: "Functional layouts",
      points: [
        { title: "Circulation", text: "Clear routes from the entrance to desks, meeting rooms and shared facilities, so people aren’t walking through each other’s workspace." },
        { title: "Zoning", text: "Noisy, collaborative activities kept apart from areas that need focus or privacy." },
        { title: "Storage", text: "Space for files, equipment and personal belongings planned in from the start, rather than squeezed in once the office is occupied." },
        { title: "Flexibility", text: "Furniture and layouts that can adapt as teams change size or the way they work." },
      ],
      image: images.workspace1,
    },
    {
      id: "areas",
      heading: "Spaces within the office",
      subsections: [
        { heading: "Reception", body: "The first impression of the business. A reception should make visitors feel expected, give them somewhere comfortable to wait, and reflect the character of the company through materials and light rather than signage alone." },
        { heading: "Meeting rooms", body: "Rooms sized for the meetings that actually happen, with comfortable seating, good light for faces and screens, and attention to privacy so conversations stay inside the room." },
        { heading: "Collaborative workspaces", body: "Open desks and informal seating where teams can work side by side, with enough separation and storage to keep the area calm." },
        { heading: "Private offices", body: "Focused rooms for leaders, or for work that needs quiet and confidentiality, often with space for a small meeting." },
      ],
      image: images.reception1,
    },
    {
      id: "commercial",
      heading: "Commercial spaces",
      body: [
        "Not every commercial interior is an office. Wherever a business welcomes people, the same principles apply: a layout that makes sense the moment someone walks in, materials that can handle daily use, and an atmosphere that matches the brand. Tell us about your space and how it’s used, and we’ll discuss how we can help.",
      ],
      image: images.lounge1,
    },
    {
      id: "materials",
      heading: "Materials, light and comfort",
      body: [
        "Workplaces see far more wear than most homes, so finishes are chosen for durability and easy upkeep as well as appearance. Lighting is planned in layers: general light for the room, task light where people work, and warmer light in places to pause.",
        "Comfort also depends on sound. Soft finishes, fabric, timber and thoughtful zoning help keep noise down in open areas, so the office stays pleasant through the day. Wooden flooring can bring warmth to reception areas and private offices, and we supply and install it as part of the interior.",
      ],
      link: { href: P.flooring, text: "Wooden flooring for workplaces" },
    },
    {
      id: "furniture",
      heading: "Furniture and storage",
      body: [
        "Desks, seating, meeting tables and storage define how an office works day to day. Alongside furniture selection, we provide custom pieces — a reception desk, built-in storage, joinery for a meeting room — designed to fit the space and the brand.",
      ],
      link: { href: P.furniture, text: "Custom furniture" },
      image: images.office1,
    },
    {
      id: "principles",
      heading: "Designing for productive environments",
      points: [
        { title: "Daylight", text: "Natural light makes a space more pleasant to spend a day in, so desks and shared areas are placed to make the most of the windows." },
        { title: "Choice", text: "Different tasks need different settings. A mix of places to work lets people choose what suits the moment." },
        { title: "Calm", text: "Visual clutter and noise are tiring. Planned storage and sensible zoning keep the office calm." },
        { title: "Identity", text: "Materials, colour and detail can express the character of a business without relying on logos alone." },
      ],
    },
    {
      id: "process",
      heading: "How we work with businesses",
      steps: [
        { title: "Brief", text: "We learn about the business, the team and how the space is used today, along with practical constraints such as timelines and whether the office stays occupied during the work." },
        { title: "Space planning", text: "The layout is planned around teams, meeting needs and movement through the office." },
        { title: "Design development", text: "Materials, lighting, furniture and storage are developed into a complete design." },
        { title: "Execution", text: "The design is carried through to a finished workplace." },
      ],
    },
  ],
  faqs: [
    { q: "What information helps you plan an office?", a: "The approximate floor area, how many people use the space, the number of meeting rooms or private offices you need, and any plans for growth. Floor plans or photographs are helpful too — we’ll ask for them when we reply." },
    { q: "Can flooring and custom furniture be part of an office project?", a: "Yes. We supply and install wooden flooring and provide custom furniture, so both can be planned as part of the workplace design." },
    { q: "How much does an office interior cost?", a: "It depends on the floor area, the number of enclosed rooms, the furniture and storage needed, the materials chosen and whether the space is bare or being refitted. We’ll talk through these with you once we understand the brief." },
  ],
  related: ["interior-designers-nagpur", "custom-furniture-nagpur", "wooden-flooring-nagpur"],
  updated: "2026-12-16",
};

const flooring: ServicePageData = {
  slug: "wooden-flooring-nagpur",
  path: P.flooring,
  navLabel: "Wooden flooring",
  metaTitle: "Wooden Flooring Supply & Installation in Nagpur",
  description:
    "Wooden flooring supplied and installed in Nagpur for homes and workplaces. How to choose the right floor, what installation involves and how to care for it.",
  eyebrow: "Wooden flooring · Nagpur",
  h1: "Wooden Flooring Supply and Installation in Nagpur",
  intro: [
    "Wood brings a warmth to a room that few other materials can — in its colour, its texture and the way it feels underfoot.",
    "Fiora Spaces supplies and installs wooden flooring for homes and workplaces in Nagpur. Because we’re also interior designers, we help you choose a floor that suits the whole room: its light, its furniture and the way it’s used.",
  ],
  heroImage: images.materialsThreshold,
  projectType: "Wooden Flooring",
  schema: { name: "Wooden flooring supply and installation in Nagpur", serviceType: "Wooden flooring supply and installation" },
  summary: "Wooden flooring for homes and workplaces, supplied and installed.",
  sections: [
    {
      id: "why",
      heading: "Why choose a wooden floor",
      body: [
        "A wooden floor changes the character of a space. It softens hard-edged rooms, balances stone and plaster, and gives a home or office a natural warmth that carries through every season.",
        "It’s also a long-term decision. The floor sits beneath everything else in the interior, so choosing it with the rest of the design — rather than after — makes the whole space feel more coherent.",
      ],
    },
    {
      id: "supply",
      heading: "Supply and installation, together",
      body: [
        "We look after both the supply and the installation of wooden flooring. That means one point of contact from choosing the floor to walking on it, and a floor selected with installation in mind from the start.",
        "When you get in touch, we’ll talk you through the flooring options we can supply for your project and how each suits the room you have in mind.",
      ],
    },
    {
      id: "applications",
      heading: "Where wooden flooring works",
      subsections: [
        { heading: "Living and dining rooms", body: "The most natural place for wood: large, connected areas where one continuous floor ties the space together." },
        { heading: "Bedrooms", body: "Wood feels warm underfoot and quiet, which suits rooms meant for rest." },
        { heading: "Offices and workplaces", body: "Reception areas, private offices and meeting rooms gain warmth and a sense of quality, though busy areas need a finish suited to heavier foot traffic." },
        { heading: "Where to be careful", body: "Wood and standing water don’t mix, so bathrooms and other wet areas usually call for a different material. We’ll tell you if a room isn’t well suited to wood." },
      ],
      image: images.chevron1,
    },
    {
      id: "choosing",
      heading: "How to choose the right floor",
      points: [
        { title: "How the room is used", text: "Foot traffic, children, pets and furniture that gets moved around all influence which floor and finish will last." },
        { title: "Light", text: "Strong sunlight can change the colour of wood over time, and light also affects how warm or cool a tone looks. It’s worth seeing samples in the room itself." },
        { title: "Colour and tone", text: "Lighter floors make a room feel more open; deeper tones feel richer and more grounded. Consider the walls, furniture and joinery together." },
        { title: "Pattern", text: "Straight planks feel calm and continuous, while patterns such as herringbone or chevron add movement and detail. Ask which patterns are available for the floor you choose." },
        { title: "Finish", text: "Matte and more reflective finishes look and wear differently. The right one depends on the look you want and how much upkeep suits you." },
        { title: "Climate", text: "Humidity and temperature affect wood, so the room’s conditions are part of the recommendation." },
      ],
    },
    {
      id: "installation",
      heading: "What installation involves",
      steps: [
        { title: "Measuring and checking the base", text: "Every installation starts with the room itself. A wooden floor needs a base that is level, dry and sound, so the condition of the existing floor is checked before work begins." },
        { title: "Settling in", text: "Some flooring needs time to adjust to the room’s temperature and humidity before it’s laid. We’ll tell you if yours does." },
        { title: "Laying the floor", text: "The floor is laid in the agreed direction and pattern, with attention to doorways, thresholds and edges." },
        { title: "Finishing", text: "Edges and transitions to other floors are finished neatly, so the floor looks complete where it meets walls and other materials." },
      ],
      note: "How long it takes depends on the area and the flooring chosen; we’ll explain what to expect for your room.",
    },
    {
      id: "care",
      heading: "Caring for a wooden floor",
      body: ["A wooden floor rewards a little regular care. As general guidance:"],
      points: [
        { text: "Sweep or vacuum with a soft brush regularly — grit is what scratches a finish." },
        { text: "Wipe up spills straight away, and avoid wet mopping or leaving standing water." },
        { text: "Put felt pads under chair and table legs, and lift heavy furniture rather than dragging it." },
        { text: "Use doormats at entrances to catch dirt before it reaches the floor." },
        { text: "Draw curtains or blinds where strong, direct sun falls on the floor for long periods." },
      ],
      note: "Always follow the care instructions for the specific flooring and finish you’ve chosen — ask us for the guidance that applies to your floor.",
    },
    {
      id: "design",
      heading: "Flooring as part of the interior",
      body: [
        [
          "Floors work best when they’re chosen with everything above them. If you’re planning a ",
          { href: P.residential, text: "home interior" },
          " or an ",
          { href: P.office, text: "office" },
          ", we can coordinate the flooring with the layout, joinery and furniture so the whole space feels connected.",
        ],
      ],
    },
  ],
  faqs: [
    { q: "Do you supply and install wooden flooring for offices as well as homes?", a: "Yes. We supply and install wooden flooring for homes and for workplaces." },
    { q: "Can I use wooden flooring in a kitchen or bathroom?", a: "Bathrooms and other areas with standing water usually aren’t suitable for wood. For kitchens it depends on the flooring and how the space is used, so we’ll advise for your room." },
    { q: "What does wooden flooring cost?", a: "It depends on the flooring chosen, the area, the pattern and the condition of the existing floor. Share the room sizes and what you have in mind, and we’ll talk you through the options." },
  ],
  related: ["residential-interiors-nagpur", "office-interiors-nagpur", "interior-designers-nagpur"],
  updated: "2026-12-16",
};

const furniture: ServicePageData = {
  slug: "custom-furniture-nagpur",
  path: P.furniture,
  navLabel: "Custom furniture & wardrobes",
  metaTitle: "Custom Furniture & Modular Wardrobes in Nagpur",
  description:
    "Custom furniture and modular wardrobes from Fiora Spaces in Nagpur: storage, wardrobes and furniture planned to fit your home or workplace exactly.",
  eyebrow: "Custom furniture · Nagpur",
  h1: "Custom Furniture and Modular Wardrobes in Nagpur",
  intro: [
    "The best storage is the kind you hardly notice: a wardrobe that fits its wall exactly, shelving that turns an awkward corner into something useful, a unit that holds everything and still looks calm.",
    "Fiora Spaces provides custom furniture and modular wardrobes for homes and workplaces in Nagpur, planned as part of the interior so every piece fits the room and the way you use it.",
  ],
  heroImage: images.joinery1,
  projectType: "Custom Furniture",
  schema: { name: "Custom furniture and modular wardrobes in Nagpur", serviceType: "Custom furniture and modular wardrobes" },
  summary: "Wardrobes, storage and furniture planned to fit the space exactly.",
  sections: [
    {
      id: "why",
      heading: "Why custom furniture",
      body: [
        "Standard furniture is made for an average room. Real rooms have beams, windows in inconvenient places, uneven alcoves and ceilings of different heights. Furniture designed for the space uses every useful centimetre, and lines up with the walls, windows and other joinery so the room feels resolved.",
      ],
    },
    {
      id: "wardrobes",
      heading: "Modular wardrobes",
      body: ["A wardrobe is one of the largest pieces in a bedroom, so it deserves careful planning. We design modular wardrobes around the wall they stand on and the things they need to hold."],
      points: [
        { title: "Internal layout", text: "Hanging space, shelves, drawers and compartments arranged around what you own — long garments, folded clothes, shoes, bags and accessories." },
        { title: "Doors", text: "Hinged or sliding doors, chosen for the size of the room and the space in front of the wardrobe." },
        { title: "Height", text: "Using the full height of the wall where possible, with less-used things stored higher up." },
        { title: "Finish", text: "Fronts and handles chosen to sit comfortably with the rest of the bedroom." },
      ],
      image: images.bedroom1,
    },
    {
      id: "storage",
      heading: "Storage throughout the home",
      body: [
        "Storage planning reaches well beyond the bedroom. Entrances need a place for shoes, keys and bags; living rooms need somewhere for books, devices and the things that otherwise pile up; a study needs shelving and cable management that keep the desk clear.",
        "Planning this at the design stage means storage can be built into walls and alcoves, instead of being added later as free-standing pieces that crowd the room.",
      ],
      image: images.niche1,
    },
    {
      id: "pieces",
      heading: "Furniture designed for the space",
      subsections: [
        { heading: "Living room units", body: "Units for the television, books and display pieces, sized to the wall and designed to hide cables and clutter." },
        { heading: "Study and work areas", body: "Desks and shelving fitted into a corner, an alcove or a spare room, so working from home doesn’t take over the house." },
        { heading: "Bedroom furniture", body: "Headboards, side tables and dressing units that match the wardrobes and the room’s palette." },
        {
          heading: "For workplaces",
          body: ["Reception desks, storage walls and meeting-room joinery designed to fit the space and reflect the business — see ", { href: P.office, text: "office and commercial interiors" }, "."],
        },
      ],
    },
    {
      id: "materials",
      heading: "Materials and finishes",
      body: [
        "Custom furniture is specified for how it will be used as well as how it looks. Surfaces touched every day, such as wardrobe doors and handles, need to wear well; pieces near kitchens and bathrooms need materials suited to moisture; open shelving is a chance to bring in the warmth of timber.",
        "We’ll talk through the material and finish options for your pieces, and how they work with the flooring, walls and fabrics around them.",
      ],
    },
    {
      id: "coordination",
      heading: "Designed with the whole interior",
      body: [
        [
          "Furniture is most successful when it’s designed at the same time as the rest of the space. As part of a ",
          { href: P.residential, text: "residential interior" },
          ", custom pieces can be planned with the layout, lighting and ",
          { href: P.flooring, text: "wooden flooring" },
          " so everything fits together — down to the height of a skirting and the line of a shelf.",
        ],
      ],
    },
    {
      id: "process",
      heading: "From measurements to finished pieces",
      steps: [
        { title: "Measure", text: "Accurate measurements of the space, including the details that affect fit: skirting, sockets, windows and ceiling height." },
        { title: "Design", text: "Layouts, internal arrangements and finishes are drawn up for you to review." },
        { title: "Confirm", text: "Materials, hardware and details are agreed before anything is made." },
        { title: "Fit", text: "The finished pieces are fitted in place and adjusted so doors and drawers run smoothly." },
      ],
    },
  ],
  faqs: [
    { q: "Can modular wardrobes be planned for a single room?", a: "Yes. Wardrobes and storage can be designed for one room or as part of a larger interior." },
    { q: "Do you design custom furniture for offices?", a: "Yes. Custom pieces such as reception desks, storage and meeting-room joinery can be part of an office or commercial interior." },
    { q: "How much does custom furniture cost?", a: "It depends on the size of each piece, the materials and finishes, and the internal fittings. Tell us what you need and the room sizes, and we’ll discuss the options." },
  ],
  related: ["residential-interiors-nagpur", "interior-designers-nagpur", "wooden-flooring-nagpur"],
  updated: "2026-12-16",
};

export const services: Record<ServiceSlug, ServicePageData> = {
  "interior-designers-nagpur": hub,
  "residential-interiors-nagpur": residential,
  "office-interiors-nagpur": office,
  "wooden-flooring-nagpur": flooring,
  "custom-furniture-nagpur": furniture,
};

/** Order used in navigation, the footer and the sitemap. */
export const serviceList: ServicePageData[] = [hub, residential, office, flooring, furniture];
export const serviceNav = serviceList.map((s) => ({ path: s.path, label: s.navLabel }));
