import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, Home, Search } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-16">
      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        {/* Icon */}
        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 shadow-sm">
          <Compass className="h-8 w-8 text-primary" />
        </div>

        {/* Description */}
        <div className="mt-5 space-y-3">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Oops! You've lost your way.
          </h2>

          <p className="mx-auto max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
            The page you're looking for doesn't exist, may have been moved, or
            is temporarily unavailable. Let's get you back on track.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Button asChild size="lg" className="gap-2 rounded-xl px-6">
            <Link href="/">
              <Home className="h-4 w-4" />
              Back to Home
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>

          <Button
            asChild
            size="lg"
            variant="outline"
            className="gap-2 rounded-xl px-6"
          >
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Link>
          </Button>
        </div>

        {/* Footer */}
        <div className="mt-16 flex items-center gap-2 text-xs text-muted-foreground">
          <Search className="h-3.5 w-3.5" />
          <span>Lost? Try navigating from the homepage.</span>
        </div>
      </div>
    </main>
  );
}
