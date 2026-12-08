export type HardwareDomain =
  | "Robotics"
  | "IoT"
  | "Embedded"
  | "VLSI & FPGA"
  | "Power & Energy"
  | "Assistive Tech";

export type ProjectStatus = "Award Winner" | "Deployed" | "Prototype";

export type BomCategory =
  | "Compute"
  | "Sensor"
  | "PCB"
  | "Power"
  | "Actuator"
  | "Mechanical";

export interface CalloutPin {
  id: string;
  label: string;
  spec: string;
  detail: string;
  xPercent: number;
  yPercent: number;
}

export interface GalleryImage {
  src: string;
  caption: string;
}

export interface KeySpec {
  label: string;
  value: string;
}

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
}

export interface ProjectLinks {
  github?: string;
  schematic?: string;
  cad?: string;
  demoVideo?: string;
}

export interface HardwareProject {
  slug: string;
  title: string;
  tagline: string;
  domain: HardwareDomain;
  year: number;
  semester: string;
  status: ProjectStatus;
  featured?: boolean;
  primaryPlatform: string;
  coverImage: string;
  galleryImages: GalleryImage[];
  calloutPins?: CalloutPin[];
  problemStatement: string;
  architectureSummary: string;
  lessonsLearned: string;
  keySpecs: KeySpec[];
  bom: BomItem[];
  team: TeamMember[];
  mentor?: string;
  links: ProjectLinks;
}

export interface LabPerson {
  name: string;
  role: string;
  department: string;
  focus: string;
}

export interface LabCapability {
  title: string;
  equipment: string[];
  description: string;
}

export interface NavLinkItem {
  href: string;
  label: string;
  key: "selected" | "works" | "capabilities" | "people" | "lab";
}

export interface SiteConfig {
  collegeName: string;
  shortName: string;
  heroStatement: string;
  heroSubhead: string;
  tagline: string;
  description: string;
  location: string;
  coordinatorEmail: string;
  selectedSlugs: string[];
  navLinks: NavLinkItem[];
  labPeople: LabPerson[];
  labCapabilities: LabCapability[];
}

export type SortMode = "newest" | "alpha";

export interface ProjectFilterState {
  domain: "All" | HardwareDomain;
  year: "All" | number;
  status: "All" | ProjectStatus;
  query: string;
  sort: SortMode;
}
