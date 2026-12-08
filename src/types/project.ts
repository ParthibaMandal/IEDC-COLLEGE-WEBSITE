export type HardwareDomain =
  | "Robotics"
  | "IoT"
  | "Embedded"
  | "VLSI & FPGA"
  | "Power & Energy"
  | "Assistive Tech";

export type BuildStatus = "Deployed" | "Prototype" | "Award Winner";

export type BomCategory =
  | "Compute"
  | "Sensor"
  | "Power"
  | "Actuator"
  | "Mechanical"
  | "PCB";

export interface BomItem {
  partName: string;
  partNumber: string;
  category: BomCategory;
  quantity: number;
  notes?: string;
}

export interface TeamMember {
  name: string;
  role: string;
  department: string;
  batchYear: number;
  githubUrl?: string;
  linkedinUrl?: string;
}

export interface CalloutPin {
  id: string;
  label: string;
  spec: string;
  detail: string;
  xPercent: number;
  yPercent: number;
}

export interface HardwareProject {
  slug: string;
  title: string;
  tagline: string;
  domain: HardwareDomain;
  year: number;
  semester: string;
  status: BuildStatus;
  featured?: boolean;
  primaryPlatform: string;
  coverImage: string;
  galleryImages: { src: string; caption: string }[];
  calloutPins?: CalloutPin[];
  problemStatement: string;
  architectureSummary: string;
  lessonsLearned: string;
  keySpecs: { label: string; value: string }[];
  bom: BomItem[];
  team: TeamMember[];
  mentor?: string;
  links: {
    github?: string;
    cad?: string;
    schematic?: string;
    demoVideo?: string;
  };
}
