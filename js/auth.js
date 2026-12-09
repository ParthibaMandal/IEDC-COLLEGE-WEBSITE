(function () {
  const STORAGE_KEY = "iedc_lab_workbench_v2";
  const FIREBASE_SDK_VERSION = "13.4.0";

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
      collegeIdNumber: "CED23EC014",
      idVerificationStatus: "Verified",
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
      collegeIdNumber: "CED23EE009",
      idVerificationStatus: "Verified",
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

  const cloudConfigured = Boolean(
    window.IEDC_IS_FIREBASE_CONFIGURED && window.IEDC_FIREBASE_CONFIG
  );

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
        activeMemberId: cloudConfigured ? null : parsed.activeMemberId ?? null,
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
        bookings: cloudConfigured
          ? []
          : Array.isArray(parsed.bookings)
            ? parsed.bookings
            : fallback.bookings,
      };
    } catch {
      return fallback;
    }
  }

  let state = loadState();
  const listeners = new Set();

  // Cloud Firestore + Firebase Auth live state
  let fbReady = !cloudConfigured;
  let fbServices = null;
  let cloudUser = null;
  let cloudSavedSlugs = [];
  let cloudBookings = [];
  let unsubUserDoc = null;
  let unsubBookings = null;
  let cloudInitError = "";

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore subscriber error
      }
    });
  }

  function commit(updater) {
    state = updater(state);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / private-mode storage errors
    }
    notify();
  }

  function clampInt(val, min, max, fallback) {
    const num = parseInt(val, 10);
    if (Number.isNaN(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function formatFirebaseError(err, fallbackMsg) {
    const code = (err && err.code) || "";
    const map = {
      "auth/invalid-credential":
        "Incorrect email or password for this lab account.",
      "auth/user-not-found":
        "No lab member account matches that email address.",
      "auth/wrong-password": "Incorrect password for this lab account.",
      "auth/email-already-in-use":
        "An account with this email is already registered. Try signing in instead.",
      "auth/weak-password": "Password must be at least 6 characters long.",
      "auth/invalid-email": "Enter a valid college email address.",
      "auth/popup-closed-by-user": "Sign-in popup was closed before finishing.",
      "auth/unauthorized-domain":
        "Add this domain to Firebase Console -> Authentication -> Authorized domains.",
      "auth/operation-not-allowed":
        "Enable this sign-in provider in Firebase Console -> Authentication -> Sign-in method.",
      "auth/configuration-not-found":
        "Firebase Authentication is not initialized yet. Open Firebase Console -> Authentication -> Get started and enable Email/Password.",
      "permission-denied":
        "Permission denied by Firestore Security Rules. Verify you are signed in.",
    };
    return map[code] || (err && err.message) || fallbackMsg || "Request failed.";
  }

  function clearCloudListeners() {
    if (unsubUserDoc) {
      unsubUserDoc();
      unsubUserDoc = null;
    }
    if (unsubBookings) {
      unsubBookings();
      unsubBookings = null;
    }
  }

  function buildMemberDocPayload(firebaseUser, overrides) {
    const ov = overrides || {};
    const guestSlugs = Array.isArray(state.guestSavedSlugs)
      ? state.guestSavedSlugs
      : [];
    const baseName =
      String(ov.name || firebaseUser.displayName || "").trim() ||
      String(firebaseUser.email || "Student Builder").split("@")[0];
    const email = String(
      ov.email || firebaseUser.email || "member@college.edu"
    )
      .trim()
      .toLowerCase()
      .slice(0, 160);

    const payload = {
      uid: firebaseUser.uid,
      name: baseName.slice(0, 100),
      email: email.length >= 3 ? email : "member@college.edu",
      department: String(ov.department || "ECE").trim().slice(0, 60) || "ECE",
      batchYear: clampInt(ov.batchYear, 2020, 2040, 2027),
      role:
        String(ov.role || "Student Builder").trim().slice(0, 80) ||
        "Student Builder",
      focus: String(
        ov.focus ||
          "Prototyping embedded systems and custom PCBs in the campus IEDC hardware lab."
      )
        .trim()
        .slice(0, 400),
      clearanceLevel: "Orientation Pending",
      savedSlugs: Array.from(
        new Set([...(ov.savedSlugs || []), ...guestSlugs])
      ).slice(0, 100),
      joinedAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
    };

    const github = String(ov.githubUrl || "").trim().slice(0, 200);
    if (github) {
      payload.githubUrl = github;
    }

    const cleanIdNumber = String(ov.collegeIdNumber || "")
      .trim()
      .toUpperCase()
      .slice(0, 40);
    const cleanIdImage = String(ov.idCardImage || "").trim();
    const hasIdEvidence =
      cleanIdNumber.length >= 2 && isValidIdDataUrl(cleanIdImage);

    if (hasIdEvidence) {
      payload.collegeIdNumber = cleanIdNumber;
      payload.idCardImage = cleanIdImage;
      payload.idVerificationStatus = "Pending Review";
      payload.idSubmittedAt = new Date().toISOString();
    } else {
      payload.idVerificationStatus = "Not Submitted";
      if (cleanIdNumber) {
        payload.collegeIdNumber = cleanIdNumber;
      }
    }

    return payload;
  }

  function isValidIdDataUrl(val) {
    return (
      typeof val === "string" &&
      val.length >= 30 &&
      val.length <= 290000 &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val)
    );
  }

  function compressIdCardImage(file) {
    return new Promise((resolve) => {
      if (!file) {
        resolve({ ok: false, error: "Select a college ID card image file." });
        return;
      }
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (file.type && !allowedTypes.includes(file.type)) {
        resolve({
          ok: false,
          error: "Upload a JPG, PNG, or WebP photo of your college ID card.",
        });
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        resolve({
          ok: false,
          error: "Image file is too large (maximum 12 MB before optimization).",
        });
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        try {
          const attempts = [
            { maxDim: 760, quality: 0.76 },
            { maxDim: 640, quality: 0.62 },
            { maxDim: 520, quality: 0.48 },
            { maxDim: 420, quality: 0.38 },
          ];
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            URL.revokeObjectURL(objectUrl);
            resolve({
              ok: false,
              error: "Unable to process image in this browser.",
            });
            return;
          }

          let chosenUrl = "";
          let outW = img.naturalWidth || img.width;
          let outH = img.naturalHeight || img.height;

          for (const step of attempts) {
            const scale = Math.min(
              1,
              step.maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
            );
            outW = Math.max(1, Math.round((img.naturalWidth || 640) * scale));
            outH = Math.max(1, Math.round((img.naturalHeight || 400) * scale));
            canvas.width = outW;
            canvas.height = outH;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, outW, outH);
            ctx.drawImage(img, 0, 0, outW, outH);
            const candidate = canvas.toDataURL("image/jpeg", step.quality);
            if (isValidIdDataUrl(candidate)) {
              chosenUrl = candidate;
              if (candidate.length <= 220000) break;
            }
          }

          URL.revokeObjectURL(objectUrl);

          if (!chosenUrl) {
            resolve({
              ok: false,
              error:
                "Could not compress this ID card image small enough. Try cropping closer to the card.",
            });
            return;
          }

          const approxBytes = Math.round((chosenUrl.length * 3) / 4);
          resolve({
            ok: true,
            dataUrl: chosenUrl,
            width: outW,
            height: outH,
            byteSize: approxBytes,
          });
        } catch {
          URL.revokeObjectURL(objectUrl);
          resolve({
            ok: false,
            error: "Failed to read and optimize your ID card image.",
          });
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({
          ok: false,
          error: "Selected file could not be decoded as a valid image.",
        });
      };

      img.src = objectUrl;
    });
  }

  async function ensureMemberProfileDoc(fb, firebaseUser, overrides) {
    const userRef = fb.doc(fb.db, "users", firebaseUser.uid);
    const snap = await fb.getDoc(userRef);

    if (!snap.exists()) {
      const payload = buildMemberDocPayload(firebaseUser, overrides);
      await fb.setDoc(userRef, payload);
      if (state.guestSavedSlugs.length > 0) {
        commit((prev) => Object.assign({}, prev, { guestSavedSlugs: [] }));
      }
      return Object.assign({ id: firebaseUser.uid }, payload);
    }

    const data = snap.data();
    const guestSlugs = state.guestSavedSlugs || [];
    if (guestSlugs.length > 0) {
      const merged = Array.from(
        new Set([...(data.savedSlugs || []), ...guestSlugs])
      ).slice(0, 100);
      await fb.updateDoc(userRef, {
        savedSlugs: merged,
        updatedAt: new Date().toISOString(),
      });
      commit((prev) => Object.assign({}, prev, { guestSavedSlugs: [] }));
      data.savedSlugs = merged;
    }

    return Object.assign({ id: firebaseUser.uid }, data);
  }

  function attachFirestoreSubscriptions(fb, firebaseUser) {
    clearCloudListeners();

    const userRef = fb.doc(fb.db, "users", firebaseUser.uid);
    unsubUserDoc = fb.onSnapshot(
      userRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        cloudUser = Object.assign({ id: firebaseUser.uid }, data);
        cloudSavedSlugs = Array.isArray(data.savedSlugs) ? data.savedSlugs : [];
        notify();
      },
      (err) => {
        cloudInitError = formatFirebaseError(err, "Unable to sync user profile.");
      }
    );

    const bookingsQuery = fb.query(
      fb.collection(fb.db, "bookings"),
      fb.where("memberId", "==", firebaseUser.uid)
    );
    unsubBookings = fb.onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const rows = [];
        snapshot.forEach((docSnap) => {
          rows.push(Object.assign({ id: docSnap.id }, docSnap.data()));
        });
        rows.sort((a, b) =>
          String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
        );
        cloudBookings = rows;
        notify();
      },
      (err) => {
        cloudInitError = formatFirebaseError(
          err,
          "Unable to sync bench reservations."
        );
      }
    );
  }

  let readyResolve;
  const readyPromise = new Promise((resolve) => {
    readyResolve = resolve;
  });

  if (!cloudConfigured) {
    readyResolve(true);
  } else {
    (async function initFirebase() {
      try {
        const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
        const [appMod, authMod, fsMod] = await Promise.all([
          import(`${base}/firebase-app.js`),
          import(`${base}/firebase-auth.js`),
          import(`${base}/firebase-firestore.js`),
        ]);

        const app = appMod.initializeApp(window.IEDC_FIREBASE_CONFIG);
        const auth = authMod.getAuth(app);
        const db = fsMod.getFirestore(app);

        if (window.IEDC_FIREBASE_CONFIG.measurementId) {
          import(`${base}/firebase-analytics.js`)
            .then((analyticsMod) =>
              typeof analyticsMod.isSupported === "function"
                ? analyticsMod.isSupported().then((ok) => {
                    if (ok) analyticsMod.getAnalytics(app);
                  })
                : analyticsMod.getAnalytics(app)
            )
            .catch(() => {
              // Ignore analytics blocks (e.g. ad blockers / restricted origins)
            });
        }

        fbServices = {
          app,
          auth,
          db,
          onAuthStateChanged: authMod.onAuthStateChanged,
          signInWithEmailAndPassword: authMod.signInWithEmailAndPassword,
          createUserWithEmailAndPassword:
            authMod.createUserWithEmailAndPassword,
          signOut: authMod.signOut,
          sendPasswordResetEmail: authMod.sendPasswordResetEmail,
          GoogleAuthProvider: authMod.GoogleAuthProvider,
          signInWithPopup: authMod.signInWithPopup,
          updateAuthProfile: authMod.updateProfile,
          doc: fsMod.doc,
          getDoc: fsMod.getDoc,
          setDoc: fsMod.setDoc,
          updateDoc: fsMod.updateDoc,
          arrayUnion: fsMod.arrayUnion,
          arrayRemove: fsMod.arrayRemove,
          collection: fsMod.collection,
          addDoc: fsMod.addDoc,
          deleteDoc: fsMod.deleteDoc,
          query: fsMod.query,
          where: fsMod.where,
          onSnapshot: fsMod.onSnapshot,
        };

        authMod.onAuthStateChanged(auth, async (firebaseUser) => {
          if (!firebaseUser) {
            clearCloudListeners();
            cloudUser = null;
            cloudSavedSlugs = [];
            cloudBookings = [];
            fbReady = true;
            readyResolve(true);
            notify();
            return;
          }

          try {
            const profile = await ensureMemberProfileDoc(
              fbServices,
              firebaseUser
            );
            cloudUser = profile;
            cloudSavedSlugs = Array.isArray(profile.savedSlugs)
              ? profile.savedSlugs
              : [];
            attachFirestoreSubscriptions(fbServices, firebaseUser);
          } catch (err) {
            cloudInitError = formatFirebaseError(
              err,
              "Signed in, but failed to load member profile from Firestore."
            );
          } finally {
            fbReady = true;
            readyResolve(true);
            notify();
          }
        });
      } catch (err) {
        cloudInitError = formatFirebaseError(
          err,
          "Failed to initialize Firebase Web SDK."
        );
        fbReady = true;
        readyResolve(false);
        notify();
      }
    })();
  }

  function slugifyTitle(title) {
    const base = String(title || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return base || "lab-build-" + Date.now();
  }

  function isCloudEnabled() {
    return cloudConfigured;
  }

  function isReady() {
    return fbReady;
  }

  function ready() {
    return readyPromise;
  }

  function getCloudError() {
    return cloudInitError;
  }

  function getUser() {
    if (cloudConfigured) {
      return cloudUser;
    }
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
    if (cloudConfigured) {
      if (cloudUser) return cloudSavedSlugs;
      return state.guestSavedSlugs || [];
    }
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
    if (cloudConfigured) {
      return cloudUser ? cloudBookings : [];
    }
    const user = getUser();
    if (!user) return [];
    return state.bookings.filter((b) => b.memberId === user.id);
  }

  async function signIn(email, password) {
    const normalized = String(email || "").trim().toLowerCase();

    if (cloudConfigured) {
      await readyPromise;
      if (!fbServices) {
        return {
          ok: false,
          error: cloudInitError || "Firebase SDK is not ready yet.",
        };
      }
      try {
        const cred = await fbServices.signInWithEmailAndPassword(
          fbServices.auth,
          normalized,
          String(password || "")
        );
        const profile = await ensureMemberProfileDoc(fbServices, cred.user);
        cloudUser = profile;
        cloudSavedSlugs = Array.isArray(profile.savedSlugs)
          ? profile.savedSlugs
          : [];
        attachFirestoreSubscriptions(fbServices, cred.user);
        notify();
        return { ok: true, member: profile };
      } catch (err) {
        return {
          ok: false,
          error: formatFirebaseError(err, "Unable to sign in with Firebase."),
        };
      }
    }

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

  async function signInWithGoogle() {
    if (!cloudConfigured) {
      return {
        ok: false,
        error:
          "Google Sign-In requires Firebase config in js/firebase-config.js.",
      };
    }
    await readyPromise;
    if (!fbServices) {
      return {
        ok: false,
        error: cloudInitError || "Firebase SDK failed to load.",
      };
    }
    try {
      const provider = new fbServices.GoogleAuthProvider();
      const cred = await fbServices.signInWithPopup(fbServices.auth, provider);
      const profile = await ensureMemberProfileDoc(fbServices, cred.user);
      cloudUser = profile;
      cloudSavedSlugs = Array.isArray(profile.savedSlugs)
        ? profile.savedSlugs
        : [];
      attachFirestoreSubscriptions(fbServices, cred.user);
      notify();
      return { ok: true, member: profile };
    } catch (err) {
      return {
        ok: false,
        error: formatFirebaseError(err, "Google Sign-In failed."),
      };
    }
  }

  async function sendPasswordReset(email) {
    const normalized = String(email || "").trim().toLowerCase();
    if (!normalized) {
      return { ok: false, error: "Enter your college email address first." };
    }
    if (!cloudConfigured) {
      return {
        ok: false,
        error: "Password reset emails are available once Firebase is configured.",
      };
    }
    await readyPromise;
    if (!fbServices) {
      return { ok: false, error: "Firebase SDK not ready." };
    }
    try {
      await fbServices.sendPasswordResetEmail(fbServices.auth, normalized);
      return {
        ok: true,
        message: `Password reset email sent to ${normalized}.`,
      };
    } catch (err) {
      return {
        ok: false,
        error: formatFirebaseError(err, "Unable to send reset email."),
      };
    }
  }

  function signInDemo(email) {
    if (cloudConfigured) {
      return {
        ok: false,
        error:
          "Demo passes are disabled when Cloud Firestore is connected. Sign in with your account or Google.",
      };
    }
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

  async function signUp(input) {
    const normalized = String(input.email || "").trim().toLowerCase();

    if (cloudConfigured) {
      await readyPromise;
      if (!fbServices) {
        return {
          ok: false,
          error: cloudInitError || "Firebase SDK is not ready yet.",
        };
      }
      try {
        const cred = await fbServices.createUserWithEmailAndPassword(
          fbServices.auth,
          normalized,
          String(input.password || "")
        );
        const displayName = String(input.name || "").trim().slice(0, 100);
        if (displayName) {
          await fbServices.updateAuthProfile(cred.user, { displayName });
        }
        const profile = await ensureMemberProfileDoc(fbServices, cred.user, {
          name: displayName,
          email: normalized,
          department: input.department,
          batchYear: input.batchYear,
          focus: input.focus,
          collegeIdNumber: input.collegeIdNumber,
          idCardImage: input.idCardImage,
        });
        cloudUser = profile;
        cloudSavedSlugs = Array.isArray(profile.savedSlugs)
          ? profile.savedSlugs
          : [];
        attachFirestoreSubscriptions(fbServices, cred.user);
        notify();
        return { ok: true, member: profile };
      } catch (err) {
        return {
          ok: false,
          error: formatFirebaseError(err, "Unable to create lab account."),
        };
      }
    }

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

    const cleanIdNumber = String(input.collegeIdNumber || "")
      .trim()
      .toUpperCase()
      .slice(0, 40);
    const cleanIdImage = String(input.idCardImage || "").trim();
    const hasIdEvidence =
      cleanIdNumber.length >= 2 && isValidIdDataUrl(cleanIdImage);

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
      collegeIdNumber: cleanIdNumber,
      idCardImage: hasIdEvidence ? cleanIdImage : "",
      idVerificationStatus: hasIdEvidence ? "Pending Review" : "Not Submitted",
      idSubmittedAt: hasIdEvidence ? new Date().toISOString() : "",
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

  async function signOut() {
    if (cloudConfigured && fbServices) {
      clearCloudListeners();
      cloudUser = null;
      cloudSavedSlugs = [];
      cloudBookings = [];
      try {
        await fbServices.signOut(fbServices.auth);
      } catch {
        // Ignore signOut errors
      }
      notify();
      return;
    }
    commit((prev) => Object.assign({}, prev, { activeMemberId: null }));
  }

  async function updateProfile(patch) {
    if (cloudConfigured) {
      if (!fbServices || !cloudUser) {
        return { ok: false, error: "Sign in first to update your profile." };
      }
      const nextFields = {
        name:
          String(patch.name || cloudUser.name || "Student Builder")
            .trim()
            .slice(0, 100) || "Student Builder",
        role:
          String(patch.role || cloudUser.role || "Student Builder")
            .trim()
            .slice(0, 80) || "Student Builder",
        department:
          String(patch.department || cloudUser.department || "ECE")
            .trim()
            .slice(0, 60) || "ECE",
        batchYear: clampInt(
          patch.batchYear,
          2020,
          2040,
          cloudUser.batchYear || 2026
        ),
        focus: String(patch.focus ?? cloudUser.focus ?? "")
          .trim()
          .slice(0, 400),
        githubUrl: String(patch.githubUrl || "").trim().slice(0, 200),
        updatedAt: new Date().toISOString(),
      };

      cloudUser = Object.assign({}, cloudUser, nextFields);
      notify();

      try {
        const userRef = fbServices.doc(fbServices.db, "users", cloudUser.uid);
        await fbServices.updateDoc(userRef, nextFields);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: formatFirebaseError(err, "Failed to update Firestore profile."),
        };
      }
    }

    commit((prev) => {
      if (!prev.activeMemberId) return prev;
      return Object.assign({}, prev, {
        members: prev.members.map((m) =>
          m.id === prev.activeMemberId ? Object.assign({}, m, patch) : m
        ),
      });
    });
    return { ok: true };
  }

  async function submitIdVerification(input) {
    const cleanIdNumber = String((input && input.collegeIdNumber) || "")
      .trim()
      .toUpperCase()
      .slice(0, 40);
    const cleanIdImage = String((input && input.idCardImage) || "").trim();

    if (cleanIdNumber.length < 2) {
      return {
        ok: false,
        error: "Enter your College ID / Roll Number (at least 2 characters).",
      };
    }
    if (!isValidIdDataUrl(cleanIdImage)) {
      return {
        ok: false,
        error: "Upload a valid JPG, PNG, or WebP photo of your college ID card.",
      };
    }

    const nowIso = new Date().toISOString();
    const idFields = {
      collegeIdNumber: cleanIdNumber,
      idCardImage: cleanIdImage,
      idVerificationStatus: "Pending Review",
      idSubmittedAt: nowIso,
      updatedAt: nowIso,
    };

    if (cloudConfigured) {
      if (!fbServices || !cloudUser) {
        return {
          ok: false,
          error: "Sign in first to submit your college ID card.",
        };
      }
      if (cloudUser.idVerificationStatus === "Verified") {
        return {
          ok: false,
          error: "Your college ID is already verified.",
        };
      }
      const prevSnapshot = Object.assign({}, cloudUser);
      cloudUser = Object.assign({}, cloudUser, idFields);
      notify();

      try {
        const userRef = fbServices.doc(fbServices.db, "users", cloudUser.uid);
        await fbServices.updateDoc(userRef, idFields);
        return { ok: true };
      } catch (err) {
        cloudUser = prevSnapshot;
        notify();
        return {
          ok: false,
          error: formatFirebaseError(
            err,
            "Failed to upload college ID verification."
          ),
        };
      }
    }

    commit((prev) => {
      if (!prev.activeMemberId) return prev;
      return Object.assign({}, prev, {
        members: prev.members.map((m) =>
          m.id === prev.activeMemberId ? Object.assign({}, m, idFields) : m
        ),
      });
    });
    return { ok: true };
  }

  function isSaved(slug) {
    return getSavedSlugs().includes(slug);
  }

  function toggleSavedBuild(slug) {
    const currentlySaved = isSaved(slug);

    if (cloudConfigured && cloudUser && fbServices) {
      const nextList = currentlySaved
        ? cloudSavedSlugs.filter((s) => s !== slug)
        : [...cloudSavedSlugs, slug].slice(0, 100);
      cloudSavedSlugs = nextList;
      notify();

      const userRef = fbServices.doc(fbServices.db, "users", cloudUser.uid);
      fbServices
        .updateDoc(userRef, {
          savedSlugs: currentlySaved
            ? fbServices.arrayRemove(slug)
            : fbServices.arrayUnion(slug),
          updatedAt: new Date().toISOString(),
        })
        .catch(() => {
          // Revert if write rejected
          cloudSavedSlugs = currentlySaved
            ? [...nextList, slug]
            : nextList.filter((s) => s !== slug);
          notify();
        });
      return !currentlySaved;
    }

    commit((prev) => {
      if (!cloudConfigured && prev.activeMemberId) {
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
            (input.keySpecLabel && input.keySpecLabel.trim()) ||
            "Primary Metric",
          value:
            (input.keySpecValue && input.keySpecValue.trim()) ||
            "Bench Verified",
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

  async function addBenchBooking(input) {
    if (cloudConfigured) {
      await readyPromise;
      if (!fbServices || !cloudUser) {
        return {
          ok: false,
          requiresAuth: true,
          error:
            "Sign in with your lab account to reserve bench equipment in Cloud Firestore.",
        };
      }

      const rawDate = String(input.date || "").trim();
      const safeDate =
        rawDate.length === 10
          ? rawDate
          : new Date().toISOString().slice(0, 10);

      const bookingPayload = {
        memberId: cloudUser.uid,
        memberName:
          String(cloudUser.name || "Student Builder").trim().slice(0, 100) ||
          "Student Builder",
        memberEmail:
          String(cloudUser.email || "member@college.edu")
            .trim()
            .slice(0, 160) || "member@college.edu",
        equipmentGroup:
          String(input.equipmentGroup || "").trim().slice(0, 80) ||
          "Bench Equipment",
        toolName:
          String(input.toolName || "").trim().slice(0, 100) || "Lab Bench",
        date: safeDate,
        slot: String(input.slot || "").trim().slice(0, 40) || "14:00 – 16:00",
        projectNote: String(input.projectNote || "").trim().slice(0, 500),
        status: "Confirmed",
        createdAt: new Date().toISOString(),
      };

      try {
        const docRef = await fbServices.addDoc(
          fbServices.collection(fbServices.db, "bookings"),
          bookingPayload
        );
        const created = Object.assign({ id: docRef.id }, bookingPayload);
        if (!cloudBookings.some((b) => b.id === created.id)) {
          cloudBookings = [created, ...cloudBookings];
          notify();
        }
        return { ok: true, booking: created };
      } catch (err) {
        return {
          ok: false,
          error: formatFirebaseError(
            err,
            "Unable to save bench booking to Firestore."
          ),
        };
      }
    }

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
    return { ok: true, booking };
  }

  async function cancelBenchBooking(id) {
    if (cloudConfigured) {
      if (!fbServices || !cloudUser) {
        return { ok: false, error: "Sign in to cancel bookings." };
      }
      cloudBookings = cloudBookings.filter((b) => b.id !== id);
      notify();
      try {
        await fbServices.deleteDoc(fbServices.doc(fbServices.db, "bookings", id));
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: formatFirebaseError(err, "Unable to cancel bench booking."),
        };
      }
    }

    commit((prev) =>
      Object.assign({}, prev, {
        bookings: prev.bookings.filter((b) => b.id !== id),
      })
    );
    return { ok: true };
  }

  function subscribe(fn) {
    listeners.add(fn);
    return function unsubscribe() {
      listeners.delete(fn);
    };
  }

  window.IEDCAuth = {
    isCloudEnabled,
    isReady,
    ready,
    getCloudError,
    getUser,
    getDemoAccounts,
    getSavedSlugs,
    getSubmittedBuilds,
    getAllProjects,
    getBookings,
    signIn,
    signInWithGoogle,
    sendPasswordReset,
    signInDemo,
    signUp,
    signOut,
    updateProfile,
    submitIdVerification,
    compressIdCardImage,
    isSaved,
    toggleSavedBuild,
    addSubmittedBuild,
    deleteSubmittedBuild,
    addBenchBooking,
    cancelBenchBooking,
    subscribe,
  };
})();
