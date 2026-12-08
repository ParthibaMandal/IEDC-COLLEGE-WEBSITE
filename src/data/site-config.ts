import type { HardwareDomain } from "@/types/project";

export const HARDWARE_DOMAINS: HardwareDomain[] = [
  "Robotics",
  "IoT",
  "Embedded",
  "VLSI & FPGA",
  "Power & Energy",
  "Assistive Tech",
];

export interface LabCapability {
  title: string;
  equipment: string[];
  description: string;
}

export const siteConfig = {
  collegeName: "College of Engineering IEDC",
  shortName: "IEDC Hardware Index",
  tagline: "Student-built hardware from the campus makerspace.",
  description:
    "An open engineering archive of student hardware prototypes, custom PCBs, robotics platforms, and embedded systems built at the Innovation and Entrepreneurship Development Cell.",
  location: "Block C, Ground Floor Makerspace",
  coordinatorEmail: "iedc-hardware@college.edu",
  repoUrl: "https://github.com/iedc-college/hardware-showcase",
  navLinks: [
    { href: "/", label: "Archive" },
    { href: "/lab", label: "Hardware Lab & Submit" },
  ],
  labCapabilities: [
    {
      title: "PCB Prototyping & Assembly",
      equipment: [
        "Voltera V-One PCB Printer",
        "Hot-Air SMD Rework Station",
        "Reflow Oven & Stereo Microscope",
      ],
      description:
        "Rapid two-layer board fabrication, 0603/QFN SMD soldering, and continuity bring-up on campus.",
    },
    {
      title: "Test & Measurement Bench",
      equipment: [
        "100 MHz 4-Ch Digital Oscilloscope",
        "Benchtop Dual Programmable PSU",
        "Saleae Logic Pro 16 Analyzer",
      ],
      description:
        "Signal integrity inspection, SPI/I2C/CAN bus decoding, and thermal load profiling under load.",
    },
    {
      title: "Mechanical Fabrication",
      equipment: [
        "Bambu Lab X1E Carbon Printers",
        "60W CO2 Laser Cutter",
        "Desktop 3-Axis Aluminum CNC",
      ],
      description:
        "Carbon-fiber nylon enclosures, laser-cut acrylic test jigs, and custom milled aluminum brackets.",
    },
  ] satisfies LabCapability[],
};
