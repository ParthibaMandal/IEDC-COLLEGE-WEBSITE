import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your IEDC Hardware Lab builder account to manage saved prototypes, equipment bookings, and project submissions.",
};

export default function SignInPage() {
  return <AuthForm mode="signin" />;
}

