import { images, type ImageAsset } from "./images";

/**
 * COMPLETED PROJECTS — intentionally empty.
 *
 * Fiora Spaces is starting out, so no completed work is shown. When a real project is
 * ready, add it here and a "Completed work" sequence will appear in Design Explorations
 * automatically. Never add concept imagery here.
 *
 *   {
 *     ...images-style fields (src, alt, width, height, tone),
 *     id: "slug",
 *     title: "Project name (client-approved)",
 *     caption: "Living & dining",
 *     label: "Completed Project",
 *     category: "Residential" | "Commercial" | "Flooring" | "Furniture",
 *     location?: "Nagpur",
 *     year?: 2026,
 *   }
 */
export interface Project extends ImageAsset {
  label: "Completed Project";
  title: string;
  category: "Residential" | "Commercial" | "Flooring" | "Furniture";
  location?: string;
  year?: number;
}

export const completedProjects: Project[] = [];

/** Layout slots used by the Design Explorations composition. */
export const explorations = {
  radial: images.radial1,
  section: images.section1,
  arch: images.arch1,
  plan: images.plan1,
  board: images.board1,
} as const;
