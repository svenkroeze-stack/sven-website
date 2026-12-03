export default function NotFound() {
  return (
    <main className="grid min-h-svh place-content-center gap-4 px-5 text-center">
      <h1 className="display text-5xl font-bold">This block is missing.</h1>
      <p className="text-mist">The page you were looking for doesn&apos;t exist.</p>
      <a href="/" className="mx-auto rounded-full bg-volt px-6 py-3 text-sm font-medium text-white">Back home</a>
    </main>
  );
}
