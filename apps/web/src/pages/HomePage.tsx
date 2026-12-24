import { Link } from "react-router";

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">Evas English</h1>

      <Link to="/login">Login</Link>
    </main>
  );
}
