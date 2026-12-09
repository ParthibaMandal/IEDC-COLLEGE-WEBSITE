import type { HardwareDomain, ProjectStatus } from "@/types/project";

export type ClearanceLevel =
  | "Bench Verified"
  | "Senior Builder"
  | "Orientation Pending";

export interface LabMember {
  id: string;
  name: string;
  email: string;
  password: string;
  department: string;
  batchYear: number;
  role: string;
  focus: string;
  clearanceLevel: ClearanceLevel;
  githubUrl?: string;
  joinedAt: string;
}

export interface BenchBooking {
  id: string;
  memberId: string;
  equipmentGroup: string;
  toolName: string;
  date: string;
  slot: string;
  projectNote: string;
  status: "Confirmed" | "Completed";
  createdAt: string;
}

export interface NewBuildInput {
  title: string;
  tagline: string;
  domain: HardwareDomain;
  year: number;
  semester: string;
  status: ProjectStatus;
  primaryPlatform: string;
  problemStatement: string;
  architectureSummary: string;
  lessonsLearned?: string;
  keySpecLabel: string;
  keySpecValue: string;
  githubUrl?: string;
}

