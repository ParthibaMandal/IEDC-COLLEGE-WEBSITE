"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  BenchBooking,
  LabMember,
  NewBuildInput,
} from "@/types/auth";
import type { HardwareDomain, HardwareProject } from "@/types/project";

const STORAGE_KEY = "iedc_lab_workbench_v2";

const DOMAIN_COVER_IMAGES: Record<HardwareDomain, string> = {
  Robotics: "/images/projects/autonomous-warehouse-rover.jpg",
  IoT: "/images/projects/lorawan-air-quality-node.jpg",
  Embedded: "/images/projects/stm32-cnc-pcb-mill.jpg",
  "VLSI & FPGA": "/images/projects/artix7-fpga-dsp-analyzer.jpg",
  "Power & Energy": "/images/projects/mppt-solar-micro-inverter.jpg",
  "Assistive Tech": "/images/projects/emg-bionic-prosthetic-hand.jpg",
};

const SEEDED_MEMBERS: LabMember[] = [
  {
    id: "member-arjun",
    name: "Arjun Menon",
    email: "arjun.menon@college.edu",
    password: "iedc2026",
    department: "ECE",
    batchYear: 2026,
    role: "Embedded Systems Lead",
    focus: "STM32 motor control, KiCad 4-layer power routing, and ROS2 bridge firmware.",
    clearanceLevel: "Senior Builder",
    githubUrl: "https://github.com/iedc-college",
    joinedAt: "2024-08-19",
  },
  {
    id: "member-sneha",
    name: "Sneha Pillai",
    email: "sneha.pillai@college.edu",
    password: "iedc2026",
    department: "EEE",
    batchYear: 2026,
    role: "Power Electronics & BMS",
    focus: "Synchronous MPPT converters, current-sense telemetry, and bench battery characterization.",
    clearanceLevel: "Bench Verified",
    githubUrl: "https://github.com/iedc-college",
    joinedAt: "2024-09-04",
  },
];

const SEEDED_BOOKINGS: BenchBooking[] = [
  {
    id: "bk-seed-1",
    memberId: "member-arjun",
    equipmentGroup: "Test & Measurement",
    toolName: "4-Ch 200MHz Digital Oscilloscopes",
    date: "2026-04-16",
    slot: "14:00 – 16:00",
    projectNote: "Capturing CAN-FD differential termination ringing on Kinetix motor bus.",
    status: "Confirmed",
    createdAt: "2026-04-10T09:30:00.000Z",
  },
  {
    id: "bk-seed-2",
    memberId: "member-sneha",
    equipmentGroup: "Electronics & PCB",
    toolName: "Hot-Air Rework & Reflow Stations",
    date: "2026-04-18",
    slot: "11:30 – 13:30",
    projectNote: "Reflowing BQ25792 buck-boost controller QFN on Rev-B solar board.",
    status: "Confirmed",
    createdAt: "2026-04-11T10:15:00.000Z",
  },
];

interface StoredLabState {
  activeMemberId: string | null;
  members: LabMember[];
  savedByMember: Record<string, string[]>;
  guestSavedSlugs: string[];
  submittedBuilds: HardwareProject[];
  bookings: BenchBooking[];
}

const DEFAULT_STATE: StoredLabState = {
  activeMemberId: null,
  members: SEEDED_MEMBERS,
  savedByMember: {
    "member-arjun": ["autonomous-warehouse-rover", "stm32-cnc-pcb-mill"],
    "member-sneha": ["mppt-solar-micro-inverter", "lorawan-air-quality-node"],
  },
  guestSavedSlugs: [],
  submittedBuilds: [],
  bookings: SEEDED_BOOKINGS,
};

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `lab-build-${Date.now()}`;
}

export type AuthResult =
  | { ok: true; member: LabMember }
  | { ok: false; error: string };

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  department: string;
  batchYear: number;
  focus: string;
}

export interface LabAuthContextValue {
  mounted: boolean;
  user: LabMember | null;
  demoAccounts: Array<
    Pick<
      LabMember,
      "id" | "name" | "email" | "department" | "batchYear" | "role" | "clearanceLevel"
    >
  >;
  savedSlugs: string[];
  submittedBuilds: HardwareProject[];
  bookings: BenchBooking[];
  signIn: (email: string, password: string) => AuthResult;
  signInDemo: (email: string) => AuthResult;
  signUp: (input: SignUpInput) => AuthResult;
  signOut: () => void;
  updateProfile: (
    patch: Partial<
      Pick<
        LabMember,
        "name" | "department" | "batchYear" | "role" | "focus" | "githubUrl"
      >
    >
  ) => void;
  isSaved: (slug: string) => boolean;
  toggleSavedBuild: (slug: string) => boolean;
  addSubmittedBuild: (input: NewBuildInput) => HardwareProject;
  deleteSubmittedBuild: (slug: string) => void;
  addBenchBooking: (
    input: Omit<BenchBooking, "id" | "memberId" | "status" | "createdAt">
  ) => BenchBooking;
  cancelBenchBooking: (id: string) => void;
}

const LabAuthContext = createContext<LabAuthContextValue | null>(null);

/**
 * Provides client-persisted lab member auth, saved build bookmarks,
 * submitted student builds, and bench equipment reservations.
 */
export function LabAuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredLabState>(DEFAULT_STATE);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredLabState>;
        setState({
          activeMemberId: parsed.activeMemberId ?? null,
          members:
            Array.isArray(parsed.members) && parsed.members.length > 0
              ? parsed.members
              : SEEDED_MEMBERS,
          savedByMember: parsed.savedByMember ?? DEFAULT_STATE.savedByMember,
          guestSavedSlugs: Array.isArray(parsed.guestSavedSlugs)
            ? parsed.guestSavedSlugs
            : [],
          submittedBuilds: Array.isArray(parsed.submittedBuilds)
            ? parsed.submittedBuilds
            : [],
          bookings: Array.isArray(parsed.bookings)
            ? parsed.bookings
            : SEEDED_BOOKINGS,
        });
      }
    } catch {
      // Ignore corrupt localStorage and preserve default lab state
    } finally {
      setMounted(true);
    }
  }, []);

  const commit = useCallback(
    (updater: (prev: StoredLabState) => StoredLabState) => {
      setState((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota/private-mode storage write failures
        }
        return next;
      });
    },
    []
  );

  const user = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) ?? null,
    [state.members, state.activeMemberId]
  );

  const savedSlugs = useMemo(() => {
    if (user) {
      return state.savedByMember[user.id] ?? [];
    }
    return state.guestSavedSlugs;
  }, [user, state.savedByMember, state.guestSavedSlugs]);

  const bookings = useMemo(() => {
    if (!user) return [];
    return state.bookings.filter((b) => b.memberId === user.id);
  }, [user, state.bookings]);

  const demoAccounts = useMemo(
    () =>
      SEEDED_MEMBERS.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        department: m.department,
        batchYear: m.batchYear,
        role: m.role,
        clearanceLevel: m.clearanceLevel,
      })),
    []
  );

  const signIn = useCallback(
    (email: string, password: string): AuthResult => {
      const normalizedEmail = email.trim().toLowerCase();
      const match = state.members.find(
        (m) => m.email.toLowerCase() === normalizedEmail
      );
      if (!match) {
        return {
          ok: false,
          error:
            "No lab member account matches that email address. Create a new account or try a demo builder account below.",
        };
      }
      if (match.password !== password) {
        return {
          ok: false,
          error:
            "Incorrect password for this lab account. Check your entry or use a demo builder sign-in.",
        };
      }
      commit((prev) => ({
        ...prev,
        activeMemberId: match.id,
      }));
      return { ok: true, member: match };
    },
    [state.members, commit]
  );

  const signInDemo = useCallback(
    (email: string): AuthResult => {
      const normalizedEmail = email.trim().toLowerCase();
      const match =
        state.members.find((m) => m.email.toLowerCase() === normalizedEmail) ??
        SEEDED_MEMBERS.find((m) => m.email.toLowerCase() === normalizedEmail);
      if (!match) {
        return { ok: false, error: "Demo account not found." };
      }
      commit((prev) => {
        const exists = prev.members.some((m) => m.id === match.id);
        return {
          ...prev,
          members: exists ? prev.members : [...prev.members, match],
          activeMemberId: match.id,
        };
      });
      return { ok: true, member: match };
    },
    [state.members, commit]
  );

  const signUp = useCallback(
    (input: SignUpInput): AuthResult => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const existing = state.members.find(
        (m) => m.email.toLowerCase() === normalizedEmail
      );
      if (existing) {
        return {
          ok: false,
          error:
            "An account with this college email is already registered. Try signing in instead.",
        };
      }

      const newMember: LabMember = {
        id: `member-${Date.now().toString(36)}`,
        name: input.name.trim(),
        email: normalizedEmail,
        password: input.password,
        department: input.department.trim() || "ECE",
        batchYear: input.batchYear || 2027,
        role: "Student Builder",
        focus:
          input.focus.trim() ||
          "Prototyping embedded systems and custom PCBs in the campus IEDC hardware lab.",
        clearanceLevel: "Orientation Pending",
        joinedAt: new Date().toISOString().slice(0, 10),
      };

      commit((prev) => ({
        ...prev,
        members: [...prev.members, newMember],
        activeMemberId: newMember.id,
        savedByMember: {
          ...prev.savedByMember,
          [newMember.id]: [...prev.guestSavedSlugs],
        },
        guestSavedSlugs: [],
      }));

      return { ok: true, member: newMember };
    },
    [state.members, commit]
  );

  const signOut = useCallback(() => {
    commit((prev) => ({
      ...prev,
      activeMemberId: null,
    }));
  }, [commit]);

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<
          LabMember,
          "name" | "department" | "batchYear" | "role" | "focus" | "githubUrl"
        >
      >
    ) => {
      commit((prev) => {
        if (!prev.activeMemberId) return prev;
        return {
          ...prev,
          members: prev.members.map((m) =>
            m.id === prev.activeMemberId ? { ...m, ...patch } : m
          ),
        };
      });
    },
    [commit]
  );

  const isSaved = useCallback(
    (slug: string) => savedSlugs.includes(slug),
    [savedSlugs]
  );

  const toggleSavedBuild = useCallback(
    (slug: string): boolean => {
      const currentlySaved = savedSlugs.includes(slug);
      commit((prev) => {
        if (prev.activeMemberId) {
          const currentList = prev.savedByMember[prev.activeMemberId] ?? [];
          const nextList = currentList.includes(slug)
            ? currentList.filter((s) => s !== slug)
            : [...currentList, slug];
          return {
            ...prev,
            savedByMember: {
              ...prev.savedByMember,
              [prev.activeMemberId]: nextList,
            },
          };
        }

        const nextGuest = prev.guestSavedSlugs.includes(slug)
          ? prev.guestSavedSlugs.filter((s) => s !== slug)
          : [...prev.guestSavedSlugs, slug];
        return {
          ...prev,
          guestSavedSlugs: nextGuest,
        };
      });
      return !currentlySaved;
    },
    [savedSlugs, commit]
  );

  const addSubmittedBuild = useCallback(
    (input: NewBuildInput): HardwareProject => {
      const baseSlug = slugifyTitle(input.title);
      const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
      const coverImage = DOMAIN_COVER_IMAGES[input.domain];
      const builder: LabMember = user ?? SEEDED_MEMBERS[0];

      const project: HardwareProject = {
        slug: uniqueSlug,
        title: input.title.trim(),
        tagline: input.tagline.trim(),
        domain: input.domain,
        year: input.year,
        semester: input.semester.trim() || "S6 · IEDC",
        status: input.status,
        primaryPlatform: input.primaryPlatform.trim(),
        coverImage,
        galleryImages: [
          {
            src: coverImage,
            caption: `${input.title.trim()} — primary bench prototype photograph`,
          },
        ],
        problemStatement: input.problemStatement.trim(),
        architectureSummary: input.architectureSummary.trim(),
        lessonsLearned:
          input.lessonsLearned?.trim() ||
          "Bench bring-up validated initial power rails and peripheral communications; next revision tightens enclosure tolerances.",
        keySpecs: [
          {
            label: input.keySpecLabel.trim() || "Primary Metric",
            value: input.keySpecValue.trim() || "Bench Verified",
          },
          {
            label: "Platform",
            value: input.primaryPlatform.trim(),
          },
          {
            label: "Submitted By",
            value: `${builder.name} (${builder.department})`,
          },
        ],
        bom: [
          {
            partName: input.primaryPlatform.trim(),
            partNumber: "MCU-CORE-01",
            category: "Compute",
            quantity: 1,
            notes: "Core compute / controller board logged in student submission",
          },
        ],
        team: [
          {
            name: builder.name,
            role: builder.role || "Lead Builder",
            department: builder.department,
            batchYear: builder.batchYear,
            githubUrl: input.githubUrl?.trim() || builder.githubUrl,
          },
        ],
        mentor: "IEDC Bench Review Queue",
        links: input.githubUrl?.trim()
          ? { github: input.githubUrl.trim() }
          : {},
      };

      commit((prev) => ({
        ...prev,
        submittedBuilds: [project, ...prev.submittedBuilds],
      }));

      return project;
    },
    [user, commit]
  );

  const deleteSubmittedBuild = useCallback(
    (slug: string) => {
      commit((prev) => ({
        ...prev,
        submittedBuilds: prev.submittedBuilds.filter((b) => b.slug !== slug),
      }));
    },
    [commit]
  );

  const addBenchBooking = useCallback(
    (
      input: Omit<BenchBooking, "id" | "memberId" | "status" | "createdAt">
    ): BenchBooking => {
      const booking: BenchBooking = {
        id: `bk-${Date.now().toString(36)}`,
        memberId: user?.id ?? "guest-session",
        equipmentGroup: input.equipmentGroup,
        toolName: input.toolName,
        date: input.date,
        slot: input.slot,
        projectNote: input.projectNote.trim(),
        status: "Confirmed",
        createdAt: new Date().toISOString(),
      };
      commit((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
      }));
      return booking;
    },
    [user, commit]
  );

  const cancelBenchBooking = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        bookings: prev.bookings.filter((b) => b.id !== id),
      }));
    },
    [commit]
  );

  const value = useMemo<LabAuthContextValue>(
    () => ({
      mounted,
      user,
      demoAccounts,
      savedSlugs,
      submittedBuilds: state.submittedBuilds,
      bookings,
      signIn,
      signInDemo,
      signUp,
      signOut,
      updateProfile,
      isSaved,
      toggleSavedBuild,
      addSubmittedBuild,
      deleteSubmittedBuild,
      addBenchBooking,
      cancelBenchBooking,
    }),
    [
      mounted,
      user,
      demoAccounts,
      savedSlugs,
      state.submittedBuilds,
      bookings,
      signIn,
      signInDemo,
      signUp,
      signOut,
      updateProfile,
      isSaved,
      toggleSavedBuild,
      addSubmittedBuild,
      deleteSubmittedBuild,
      addBenchBooking,
      cancelBenchBooking,
    ]
  );

  return (
    <LabAuthContext.Provider value={value}>{children}</LabAuthContext.Provider>
  );
}

/**
 * Access the client-persisted lab member session, bookmarks,
 * submitted prototypes, and bench booking state.
 */
export function useLabAuth(): LabAuthContextValue {
  const ctx = useContext(LabAuthContext);
  if (!ctx) {
    throw new Error("useLabAuth must be used inside LabAuthProvider");
  }
  return ctx;
}

