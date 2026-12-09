import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfileWorkbench } from "@/components/profile/profile-workbench";

export const metadata: Metadata = {
  title: "Lab Member Profile",
  description:
    "Manage saved hardware prototypes, submit student builds, book campus lab equipment, and edit your builder profile.",
};

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12">
          <div className="h-44 animate-pulse rounded-2xl border border-border bg-secondary/40" />
        </div>
      }
    >
      <ProfileWorkbench />
    </Suspense>
  );
}

