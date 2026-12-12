"use client";

import type { ReactNode } from "react";
import { Button } from "./Button";
import { scrollToId } from "@/lib/animations";
import type { ProjectType } from "@/data/site";

/** Jumps to the contact form and pre-selects a project type. */
export function EnquiryLink({ projectType, children, variant = "ghost" }: { projectType: ProjectType; children: ReactNode; variant?: "primary" | "ghost" | "light" }) {
  return (
    <Button
      href="#contact"
      variant={variant}
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("fiora:project-type", { detail: projectType }));
        scrollToId("contact");
      }}
    >
      {children}
    </Button>
  );
}
