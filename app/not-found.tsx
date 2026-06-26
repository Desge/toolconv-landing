import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="mb-4 text-6xl">🔍</p>
      <h1 className="mb-2 text-2xl font-bold text-gray-100">Page Not Found</h1>
      <p className="mb-6 text-gray-400">The page you are looking for does not exist.</p>
      <Link href="/en/" className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-500">
        Go Home
      </Link>
    </div>
  );
}
