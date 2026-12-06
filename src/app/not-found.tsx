import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0c0f] px-4 text-center text-[#eceee9] engineering-grid">
      <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
        404 · PAGE NOT FOUND
      </p>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.02em] sm:text-5xl">
        Drawing reference not found.
      </h1>
      <p className="mt-4 max-w-md text-sm text-[#9ba3ae]">
        The requested route does not exist on the Gallard Steel Limited domain.
      </p>
      <Link
        href="/"
        className="mt-8 bg-[#e85d1a] px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-[#0a0c0f] uppercase hover:bg-[#ff7a2f]"
      >
        Return to Homepage
      </Link>
    </div>
  );
}
