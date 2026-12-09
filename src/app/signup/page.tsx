import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create an IEDC Hardware Lab student builder account to bookmark reference builds, reserve bench instruments, and publish prototypes.",
};

export default function SignUpPage() {
  return <AuthForm mode="signup" />;
}

