(function () {
  const STORAGE_KEY = "iedc_lab_workbench_v2";

  const DOMAIN_COVER_IMAGES = {
    Robotics: "images/projects/autonomous-warehouse-rover.jpg",
    IoT: "images/projects/lorawan-air-quality-node.jpg",
    Embedded: "images/projects/stm32-cnc-pcb-mill.jpg",
    "VLSI & FPGA": "images/projects/artix7-fpga-dsp-analyzer.jpg",
    "Power & Energy": "images/projects/mppt-solar-micro-inverter.jpg",
    "Assistive Tech": "images/projects/emg-bionic-prosthetic-hand.jpg",
  };

  const SEEDED_MEMBERS = [
    {
      id: "member-arjun",
      name: "Arjun Menon",
      email: "arjun.menon@college.edu",
      password: "iedc2026",
      department: "ECE",
      batchYear: 2026,
      role: "Embedded Systems Lead",
      focus:
        "STM32 motor control, KiCad 4-layer power routing, and ROS2 bridge firmware.",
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
      focus:
        "Synchronous MPPT converters, current-sense telemetry, and bench battery characterization.",
      clearanceLevel: "Bench Verified",
      githubUrl: "https://github.com/iedc-college",
      joinedAt: "2024-09-04",
    },
  ];

  const SEEDED_BOOKINGS = [
    {
      id: "bk-seed-1",
      memberId: "member-arjun",
      equipmentGroup: "Test & Measurement Bench",
      toolName: "100 MHz 4-Ch Digital Oscilloscope",
      date: "2026-04-16",
      slot: "14:00 – 16:00",
      projectNote:
        "Capturing CAN-FD differential termination ringing on Kinetix motor bus.",
      status: "Confirmed",
      createdAt: "2026-04-10T09:30:00.000Z",
    },
    {
      id: "bk-seed-2",
      memberId: "member-sneha",
      equipmentGroup: "PCB Prototyping & Assembly",
      toolName: "Hot-Air SMD Rework Station",
      date: "2026-04-18",
      slot: "11:30 – 13:30",
      projectNote:
        "Reflowing BQ25792 buck-boost controller QFN on Rev-B solar board.",
      status: "Confirmed",
      createdAt: "2026-04-11T10:15:00.000Z",
    },
  ];

  function createDefaultState() {
    return {
      activeMemberId: null,
      members: SEEDED_MEMBERS.slice(),
      savedByMember: {
        "member-arjun": ["autonomous-warehouse-rover", "stm32-cnc-pcb-mill"],
        "member-sneha": [
          "mppt-solar-micro-inverter",
          "lorawan-air-quality-node",
        ],
      },
      guestSavedSlugs: [],
      submittedBuilds: [],
      bookings: SEEDED_BOOKINGS.slice(),
    };
  }

  function loadState() {
    const fallback = createDefaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        activeMemberId: parsed.activeMemberId ?? null,
        members:
          Array.isArray(parsed.members) && parsed.members.length > 0
            ? parsed.members
            : fallback.members,
        savedByMember: parsed.savedByMember || fallback.savedByMember,
        guestSavedSlugs: Array.isArray(parsed.guestSavedSlugs)
          ? parsed.guestSavedSlugs
          : [],
        submittedBuilds: Array.isArray(parsed.submittedBuilds)
          ? parsed.submittedBuilds
          : [],
        bookings: Array.isArray(parsed.bookings)
          ? parsed.bookings
          : fallback.bookings,
      };
    } catch {
      return fallback;
    }
  }

  let state = loadState();
  const listeners = new Set();

  function commit(updater) {
    state = updater(state);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / private-mode storage errors
    }
    listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore subscriber error
      }
    });
  }

  function slugifyTitle(title) {
    const base = String(title || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return base || "lab-build-" + Date.now();
  }

  function getUser() {
    return state.members.find((m) => m.id === state.activeMemberId) || null;
  }

  function getDemoAccounts() {
    return SEEDED_MEMBERS.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      department: m.department,
      batchYear: m.batchYear,
      role: m.role,
      clearanceLevel: m.clearanceLevel,
    }));
  }

  function getSavedSlugs() {
    const user = getUser();
    if (user) {
      return state.savedByMember[user.id] || [];
    }
    return state.guestSavedSlugs || [];
  }

  function getSubmittedBuilds() {
    return state.submittedBuilds || [];
  }

  function getAllProjects() {
    const base = (window.IEDC && window.IEDC.HARDWARE_PROJECTS) || [];
    return [...getSubmittedBuilds(), ...base];
  }

  function getBookings() {
    const user = getUser();
    if (!user) return [];
    return state.bookings.filter((b) => b.memberId === user.id);
  }

  function signIn(email, password) {
    const normalized = String(email || "").trim().toLowerCase();
    const match = state.members.find(
      (m) => m.email.toLowerCase() === normalized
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
    commit((prev) => Object.assign({}, prev, { activeMemberId: match.id }));
    return { ok: true, member: match };
  }

  function signInDemo(email) {
    const normalized = String(email || "").trim().toLowerCase();
    const match =
      state.members.find((m) => m.email.toLowerCase() === normalized) ||
      SEEDED_MEMBERS.find((m) => m.email.toLowerCase() === normalized);
    if (!match) {
      return { ok: false, error: "Demo account not found." };
    }
    commit((prev) => {
      const exists = prev.members.some((m) => m.id === match.id);
      return Object.assign({}, prev, {
        members: exists ? prev.members : [...prev.members, match],
        activeMemberId: match.id,
      });
    });
    return { ok: true, member: match };
  }

  function signUp(input) {
    const normalized = String(input.email || "").trim().toLowerCase();
    const existing = state.members.find(
      (m) => m.email.toLowerCase() === normalized
    );
    if (existing) {
      return {
        ok: false,
        error:
          "An account with this college email is already registered. Try signing in instead.",
      };
    }

    const newMember = {
      id: "member-" + Date.now().toString(36),
      name: String(input.name || "").trim(),
      email: normalized,
      password: String(input.password || ""),
      department: String(input.department || "").trim() || "ECE",
      batchYear: Number(input.batchYear) || 2027,
      role: "Student Builder",
      focus:
        String(input.focus || "").trim() ||
        "Prototyping embedded systems and custom PCBs in the campus IEDC hardware lab.",
      clearanceLevel: "Orientation Pending",
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    commit((prev) => {
      const nextSaved = Object.assign({}, prev.savedByMember);
      nextSaved[newMember.id] = (prev.guestSavedSlugs || []).slice();
      return Object.assign({}, prev, {
        members: [...prev.members, newMember],
        activeMemberId: newMember.id,
        savedByMember: nextSaved,
        guestSavedSlugs: [],
      });
    });

    return { ok: true, member: newMember };
  }

  function signOut() {
    commit((prev) => Object.assign({}, prev, { activeMemberId: null }));
  }

  function updateProfile(patch) {
    commit((prev) => {
      if (!prev.activeMemberId) return prev;
      return Object.assign({}, prev, {
        members: prev.members.map((m) =>
          m.id === prev.activeMemberId ? Object.assign({}, m, patch) : m
        ),
      });
    });
  }

  function isSaved(slug) {
    return getSavedSlugs().includes(slug);
  }

  function toggleSavedBuild(slug) {
    const currentlySaved = isSaved(slug);
    commit((prev) => {
      if (prev.activeMemberId) {
        const currentList = prev.savedByMember[prev.activeMemberId] || [];
        const nextList = currentList.includes(slug)
          ? currentList.filter((s) => s !== slug)
          : [...currentList, slug];
        const nextSaved = Object.assign({}, prev.savedByMember);
        nextSaved[prev.activeMemberId] = nextList;
        return Object.assign({}, prev, { savedByMember: nextSaved });
      }
      const nextGuest = prev.guestSavedSlugs.includes(slug)
        ? prev.guestSavedSlugs.filter((s) => s !== slug)
        : [...prev.guestSavedSlugs, slug];
      return Object.assign({}, prev, { guestSavedSlugs: nextGuest });
    });
    return !currentlySaved;
  }

  function addSubmittedBuild(input) {
    const baseSlug = slugifyTitle(input.title);
    const uniqueSlug = baseSlug + "-" + Date.now().toString(36).slice(-4);
    const coverImage =
      DOMAIN_COVER_IMAGES[input.domain] ||
      "images/projects/stm32-cnc-pcb-mill.jpg";
    const builder = getUser() || SEEDED_MEMBERS[0];

    const project = {
      slug: uniqueSlug,
      title: String(input.title || "").trim(),
      tagline: String(input.tagline || "").trim(),
      domain: input.domain,
      year: Number(input.year) || 2026,
      semester: String(input.semester || "").trim() || "S6 · IEDC",
      status: input.status || "Prototype",
      primaryPlatform: String(input.primaryPlatform || "").trim(),
      coverImage,
      galleryImages: [
        {
          src: coverImage,
          caption:
            String(input.title || "").trim() +
            " — primary bench prototype photograph",
        },
      ],
      problemStatement: String(input.problemStatement || "").trim(),
      architectureSummary: String(input.architectureSummary || "").trim(),
      lessonsLearned:
        (input.lessonsLearned && input.lessonsLearned.trim()) ||
        "Bench bring-up validated initial power rails and peripheral communications; next revision tightens enclosure tolerances.",
      keySpecs: [
        {
          label:
            (input.keySpecLabel && input.keySpecLabel.trim()) || "Primary Metric",
          value:
            (input.keySpecValue && input.keySpecValue.trim()) || "Bench Verified",
        },
        {
          label: "Platform",
          value: String(input.primaryPlatform || "").trim(),
        },
        {
          label: "Submitted By",
          value: builder.name + " (" + builder.department + ")",
        },
      ],
      bom: [
        {
          partName: String(input.primaryPlatform || "").trim(),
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
          githubUrl:
            (input.githubUrl && input.githubUrl.trim()) || builder.githubUrl,
        },
      ],
      mentor: "IEDC Bench Review Queue",
      links:
        input.githubUrl && input.githubUrl.trim()
          ? { github: input.githubUrl.trim() }
          : {},
    };

    commit((prev) =>
      Object.assign({}, prev, {
        submittedBuilds: [project, ...prev.submittedBuilds],
      })
    );
    return project;
  }

  function deleteSubmittedBuild(slug) {
    commit((prev) =>
      Object.assign({}, prev, {
        submittedBuilds: prev.submittedBuilds.filter((b) => b.slug !== slug),
      })
    );
  }

  function addBenchBooking(input) {
    const user = getUser();
    const booking = {
      id: "bk-" + Date.now().toString(36),
      memberId: (user && user.id) || "guest-session",
      equipmentGroup: input.equipmentGroup,
      toolName: input.toolName,
      date: input.date,
      slot: input.slot,
      projectNote: String(input.projectNote || "").trim(),
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    };
    commit((prev) =>
      Object.assign({}, prev, { bookings: [booking, ...prev.bookings] })
    );
    return booking;
  }

  function cancelBenchBooking(id) {
    commit((prev) =>
      Object.assign({}, prev, {
        bookings: prev.bookings.filter((b) => b.id !== id),
      })
    );
  }

  function subscribe(fn) {
    listeners.add(fn);
    return function unsubscribe() {
      listeners.delete(fn);
    };
  }

  window.IEDCAuth = {
    getUser,
    getDemoAccounts,
    getSavedSlugs,
    getSubmittedBuilds,
    getAllProjects,
    getBookings,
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
    subscribe,
  };
})();
