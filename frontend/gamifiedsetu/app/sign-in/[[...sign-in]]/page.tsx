import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { hasValidClerkEnv } from "@/utils/clerkConfig";

export default function SignInPage() {
  if (!hasValidClerkEnv()) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream px-6 py-12 text-center text-ink">
        <h1 className="font-display text-2xl font-black">Clerk Auth Not Configured</h1>
        <p className="max-w-md text-sm text-taskgray">
          Add valid Clerk environment variables to enable hosted sign-in, or continue in demo mode.
        </p>
        <Link
          href="/dashboard"
          className="rounded-xl border-2 border-ink bg-tealpop px-4 py-2 font-display text-sm font-bold shadow-[2px_2px_0_#172A32]"
        >
          Open Dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-6 py-12">
      <SignIn
        path="/sign-in"
        routing="path"
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/dashboard"
        appearance={{
          variables: {
            colorPrimary: "#dc6f51", // coral
            colorForeground: "#172a32", // ink
            colorBackground: "#ffffff",
          },
        }}
      />
    </main>
  );
}
