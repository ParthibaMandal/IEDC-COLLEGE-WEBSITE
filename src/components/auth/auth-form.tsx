"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  ShieldCheck,
  UserPlus,
  Wrench,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLabAuth } from "@/components/auth/lab-auth-provider";
import { cn } from "@/lib/utils";

interface AuthFormProps {
  mode: "signin" | "signup";
}

type FieldKey = "name" | "email" | "password";

const DEPARTMENTS = ["ECE", "EEE", "ME", "CSE", "AEI", "Robotics & Automation"];
const BATCH_YEARS = [2025, 2026, 2027, 2028, 2029];

function validateAuthField(
  field: FieldKey,
  value: string,
  mode: "signin" | "signup"
): string {
  const trimmed = value.trim();
  if (field === "name" && mode === "signup") {
    if (!trimmed) return "Full name is required.";
    if (trimmed.length < 2) return "Enter at least 2 characters for your name.";
    return "";
  }
  if (field === "email") {
    if (!trimmed) return "College email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "Enter a valid email address (for example, name@college.edu).";
    }
    return "";
  }
  if (field === "password") {
    if (!value) return "Password is required.";
    if (value.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    return "";
  }
  return "";
}

/**
 * Accessible sign-in and create-account experience grounded in
 * semantic HTML constraints, proper autocomplete tokens, and
 * post-interaction ARIA validation state.
 */
export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { user, demoAccounts, signIn, signInDemo, signUp, signOut } = useLabAuth();
  const isSignUp = mode === "signup";
  const formHeadingId = useId();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("ECE");
  const [batchYear, setBatchYear] = useState(2027);
  const [focus, setFocus] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRecoveryHint, setShowRecoveryHint] = useState(false);

  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState("");

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const nameError = isSignUp ? validateAuthField("name", name, mode) : "";
  const emailError = validateAuthField("email", email, mode);
  const passwordError = validateAuthField("password", password, mode);

  const showNameError = Boolean(isSignUp && (touched.name || submitted) && nameError);
  const showEmailError = Boolean((touched.email || submitted) && emailError);
  const showPasswordError = Boolean((touched.password || submitted) && passwordError);

  const handleBlur = (field: FieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value = field === "name" ? name : field === "email" ? email : password;
    const err = validateAuthField(field, value, mode);
    if (err) {
      setLiveStatus(err);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setFormError(null);

    if (isSignUp && nameError) {
      setLiveStatus(nameError);
      nameRef.current?.focus();
      return;
    }
    if (emailError) {
      setLiveStatus(emailError);
      emailRef.current?.focus();
      return;
    }
    if (passwordError) {
      setLiveStatus(passwordError);
      passwordRef.current?.focus();
      return;
    }

    const result = isSignUp
      ? signUp({
          name,
          email,
          password,
          department,
          batchYear,
          focus,
        })
      : signIn(email, password);

    if (!result.ok) {
      setFormError(result.error);
      setLiveStatus(result.error);
      return;
    }

    setLiveStatus(`Signed in as ${result.member.name}. Redirecting to workbench.`);
    router.push("/profile");
  };

  const handleDemoLogin = (demoEmail: string) => {
    const result = signInDemo(demoEmail);
    if (result.ok) {
      router.push("/profile");
    } else {
      setFormError(result.error);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-lab">
            IEDC Hardware Lab · Member Access
          </p>
          <h1
            id={formHeadingId}
            className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            {isSignUp ? "Create your lab builder account" : "Sign in to your lab workbench"}
          </h1>
        </div>

        <nav
          aria-label="Account access mode"
          className="inline-flex items-center rounded-lg border border-border bg-secondary/70 p-1"
        >
          <Link
            href="/login"
            aria-current={!isSignUp ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[36px] items-center rounded-md px-3.5 text-xs font-medium transition-colors",
              !isSignUp
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            aria-current={isSignUp ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[36px] items-center rounded-md px-3.5 text-xs font-medium transition-colors",
              isSignUp
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Create Account
          </Link>
        </nav>
      </div>

      {user && (
        <Alert className="mb-8 border-lab/30 bg-lab-soft/45">
          <CheckCircle2 className="size-4 text-lab" aria-hidden="true" />
          <AlertTitle className="font-display text-sm font-semibold text-foreground">
            Currently signed in as {user.name} ({user.department} &rsquo;
            {String(user.batchYear).slice(-2)})
          </AlertTitle>
          <AlertDescription className="mt-1 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              Your workbench, saved builds, and bench equipment reservations are active in this browser session.
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                className="bg-lab text-white hover:bg-lab/90"
                render={<Link href="/profile" />}
              >
                Open Profile Workbench
                <ArrowRight className="ml-1.5 size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={signOut}
              >
                <LogOut className="mr-1.5 size-3.5" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <section
          aria-labelledby={formHeadingId}
          className="rounded-2xl border border-border/90 bg-card p-6 shadow-xs sm:p-8 lg:col-span-7"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4">
            <h2 className="font-display text-lg font-semibold text-foreground">
              {isSignUp ? "Student Builder Registration" : "Member Credentials"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Fields marked <span aria-hidden="true">*</span> are required.
            </p>
          </div>

          <div className="sr-only" aria-live="polite">
            {liveStatus}
          </div>

          {formError && (
            <Alert variant="destructive" role="alert" className="mb-6">
              <AlertCircle className="size-4" aria-hidden="true" />
              <AlertTitle>Unable to authenticate</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <form noValidate onSubmit={handleSubmit} className="space-y-5">
            {isSignUp && (
              <>
                <div className="space-y-1.5">
                  <label
                    htmlFor="full-name"
                    className="block text-sm font-medium text-foreground"
                  >
                    Full Name <span aria-hidden="true" className="text-copper">*</span>
                  </label>
                  <Input
                    ref={nameRef}
                    id="full-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => handleBlur("name")}
                    aria-invalid={showNameError ? "true" : "false"}
                    aria-describedby={showNameError ? "full-name-error" : undefined}
                    placeholder="e.g. Meera Krishnan"
                    className={cn(
                      "h-11 bg-background",
                      showNameError &&
                        "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                    )}
                  />
                  {showNameError && (
                    <p
                      id="full-name-error"
                      className="flex items-center gap-1.5 text-xs font-medium text-destructive"
                    >
                      <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
                      <span>{nameError}</span>
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="department"
                      className="block text-sm font-medium text-foreground"
                    >
                      Department <span aria-hidden="true" className="text-copper">*</span>
                    </label>
                    <select
                      id="department"
                      name="department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="batch-year"
                      className="block text-sm font-medium text-foreground"
                    >
                      Graduation Batch <span aria-hidden="true" className="text-copper">*</span>
                    </label>
                    <select
                      id="batch-year"
                      name="batchYear"
                      value={batchYear}
                      onChange={(e) => setBatchYear(Number(e.target.value))}
                      className="h-11 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {BATCH_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          Batch {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground"
              >
                College Email <span aria-hidden="true" className="text-copper">*</span>
              </label>
              <Input
                ref={emailRef}
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => handleBlur("email")}
                aria-invalid={showEmailError ? "true" : "false"}
                aria-describedby={showEmailError ? "email-error" : "email-hint"}
                placeholder="student@college.edu"
                className={cn(
                  "h-11 bg-background",
                  showEmailError &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                )}
              />
              {showEmailError ? (
                <p
                  id="email-error"
                  className="flex items-center gap-1.5 text-xs font-medium text-destructive"
                >
                  <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
                  <span>{emailError}</span>
                </p>
              ) : (
                <p id="email-hint" className="text-xs text-muted-foreground">
                  {isSignUp
                    ? "Used for bench reservation confirmations and lab peer reviews."
                    : "Enter your registered campus email or select a demo builder account."}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-foreground"
                >
                  Password <span aria-hidden="true" className="text-copper">*</span>
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => setShowRecoveryHint((v) => !v)}
                    aria-expanded={showRecoveryHint}
                    className="text-xs font-medium text-lab underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs px-1"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative">
                <Input
                  ref={passwordRef}
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  enterKeyHint={isSignUp ? "next" : "done"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => handleBlur("password")}
                  aria-invalid={showPasswordError ? "true" : "false"}
                  aria-describedby={
                    showPasswordError ? "password-error" : "password-rules"
                  }
                  placeholder={isSignUp ? "Minimum 6 characters" : "Enter your password"}
                  className={cn(
                    "h-11 bg-background pr-20",
                    showPasswordError &&
                      "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1 right-1 inline-flex h-9 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="size-3.5" aria-hidden="true" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="size-3.5" aria-hidden="true" />
                      <span>Show</span>
                    </>
                  )}
                </button>
              </div>

              {showPasswordError ? (
                <p
                  id="password-error"
                  className="flex items-center gap-1.5 text-xs font-medium text-destructive"
                >
                  <AlertCircle className="size-3.5 shrink-0" role="img" aria-label="Error" />
                  <span>{passwordError}</span>
                </p>
              ) : (
                <p id="password-rules" className="text-xs text-muted-foreground">
                  {isSignUp
                    ? "At least 6 characters. Password managers and paste are enabled."
                    : "Demo accounts accept password \"iedc2026\" or one-click login."}
                </p>
              )}

              {!isSignUp && showRecoveryHint && (
                <Alert className="mt-2 border-border bg-secondary/50">
                  <KeyRound className="size-4 text-lab" aria-hidden="true" />
                  <AlertTitle className="text-xs font-semibold">
                    Lab Account Reset & Demo Recovery
                  </AlertTitle>
                  <AlertDescription className="text-xs text-muted-foreground">
                    Because this lab portal runs in local browser workbench mode, seeded demo builder accounts use{" "}
                    <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                      iedc2026
                    </code>
                    . For physical badge resets in the makerspace, email the faculty coordinator at{" "}
                    <a
                      href="mailto:iedc-hw@college.edu"
                      className="font-medium text-lab underline"
                    >
                      iedc-hw@college.edu
                    </a>
                    .
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {isSignUp && (
              <div className="space-y-1.5">
                <label
                  htmlFor="hardware-focus"
                  className="block text-sm font-medium text-foreground"
                >
                  Primary Hardware Focus{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    (Optional)
                  </span>
                </label>
                <Input
                  id="hardware-focus"
                  name="focus"
                  type="text"
                  enterKeyHint="done"
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  placeholder="e.g. STM32 motor control, KiCad 4-layer PCBs, FPGA DSP"
                  className="h-11 bg-background"
                />
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                size="lg"
                className="h-11 w-full bg-primary text-primary-foreground hover:bg-lab"
              >
                {isSignUp ? (
                  <>
                    <UserPlus className="mr-2 size-4" aria-hidden="true" />
                    Create Account & Open Workbench
                  </>
                ) : (
                  <>
                    Sign In to Lab Workbench
                    <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          </form>

          <div className="mt-6 border-t border-border/70 pt-5 text-xs text-muted-foreground">
            {isSignUp ? (
              <p>
                Already registered in the IEDC lab?{" "}
                <Link
                  href="/login"
                  className="font-medium text-lab underline underline-offset-4 hover:text-foreground"
                >
                  Sign in here
                </Link>
                .
              </p>
            ) : (
              <p>
                New student builder joining the lab?{" "}
                <Link
                  href="/signup"
                  className="font-medium text-lab underline underline-offset-4 hover:text-foreground"
                >
                  Create a lab account
                </Link>
                .
              </p>
            )}
          </div>
        </section>

        <aside
          aria-label="Lab workbench features and demo accounts"
          className="space-y-6 lg:col-span-5"
        >
          <div className="rounded-2xl border border-border/90 bg-secondary/45 p-6">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-lab">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Instant Demo Lab Passes
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Explore the full student workbench right away using a seeded campus builder profile. Any bookmarks, equipment bookings, or build submissions persist locally in your browser.
            </p>

            <div className="mt-4 space-y-2.5">
              {demoAccounts.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleDemoLogin(demo.email)}
                  className="group flex w-full items-center justify-between gap-3 rounded-xl border border-border/90 bg-card px-4 py-3 text-left transition-colors hover:border-lab/50 hover:bg-lab-soft/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-semibold text-foreground">
                        {demo.name}
                      </span>
                      <span className="rounded bg-lab-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-lab">
                        {demo.clearanceLevel}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                      {demo.email} · {demo.department} &rsquo;
                      {String(demo.batchYear).slice(-2)}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-lab group-hover:translate-x-0.5 transition-transform">
                    Enter
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border/90 bg-card p-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              What a Lab Account Unlocks
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-foreground">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-lab-soft text-lab">
                  <Wrench className="size-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">2-Hour Bench Equipment Reservations</p>
                  <p className="text-xs text-muted-foreground">
                    Book 4-channel oscilloscopes, SMD hot-air rework stations, or Bambu X1-Carbon printers.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-copper-soft text-copper">
                  <Cpu className="size-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">Live Prototype Dossier Submissions</p>
                  <p className="text-xs text-muted-foreground">
                    Publish student builds directly into the Works Archive alongside verified BOM specs.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary text-foreground">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">Pinned Reference Builds</p>
                  <p className="text-xs text-muted-foreground">
                    Bookmark schematics, PCB stackups, and BOMs from prior student cohorts in one place.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

