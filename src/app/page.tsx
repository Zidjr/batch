export default function HomePage() {
  return (
    <main className="min-h-screen w-full flex flex-col bg-cream-white">
      <section
        className="flex-1 w-full flex items-center justify-center px-6 py-16"
        style={{
          backgroundImage: "url('/brand/pattern-swiss-grid.svg')",
          backgroundRepeat: "repeat",
          backgroundSize: "96px 96px",
        }}
      >
        <h1 className="font-display font-black text-[clamp(4.5rem,18vw,13rem)] leading-[0.84] tracking-[0.02em] uppercase text-carbon select-none">
          BATCH
        </h1>
      </section>
      <footer
        aria-label="Batch architectural pattern"
        className="w-full h-32 border-t border-carbon/15 bg-cream-white"
        style={{
          backgroundImage: "url('/brand/pattern-swiss-batch.svg')",
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
          backgroundPosition: "center top",
        }}
      />
    </main>
  );
}
