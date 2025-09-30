import Tetris from "@/components/Tetris";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold font-headline mb-4 text-primary">
        Next.js Tetris
      </h1>
      <Tetris />
    </main>
  );
}
