import { ClientSection } from "@/lib/client-section";


export const metadata = { title: "QUAL CEL AI" };

export default function Page() {
  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-[#001428] mb-4">
        QUAL CEL AI
      </h1>
      <ClientSection />
    </main>
  );
}
