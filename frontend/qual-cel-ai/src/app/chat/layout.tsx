import { Metadata } from "next";

export const metadata: Metadata = {
  title: "QualCel AI",
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="container mx-auto max-w-5xl px-4 py-8">
      {children}
    </main>
  );
}