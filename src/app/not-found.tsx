import Link from "next/link";
import { ArrowLeft, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-328 px-5 py-20 sm:px-8 lg:px-10">
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-2xs sm:p-12">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-border bg-secondary text-lab">
          <Cpu className="size-5" aria-hidden="true" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
          HTTP 404 · Route Not Found
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground">
          Bench route does not exist
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          The requested page or hardware prototype could not be found in the IEDC lab archive.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            className="bg-primary text-primary-foreground hover:bg-lab"
            render={<Link href="/#works" />}
          >
            <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
            Browse Works Archive
          </Button>
          <Button variant="outline" render={<Link href="/lab" />}>
            Hardware Lab &amp; Capabilities
          </Button>
        </div>
      </div>
    </div>
  );
}

