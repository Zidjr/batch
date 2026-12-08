import Image from "next/image";

export default function HomePage() {
  return (
    <main
      className="min-h-screen w-full bg-cream-white flex items-center justify-center px-6"
      style={{
        backgroundImage: "url('/brand/pattern-swiss-grid.svg')",
        backgroundRepeat: "repeat",
        backgroundSize: "96px 96px",
      }}
    >
      <h1>
        <Image
          src="/brand/batch-logo-primary.svg"
          alt="Batch"
          width={460}
          height={120}
          priority
          className="w-full max-w-[460px] h-auto"
        />
      </h1>
    </main>
  );
}
