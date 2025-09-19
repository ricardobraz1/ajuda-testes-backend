import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="container mx-auto flex min-h-screen items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 bg-clip-text text-transparent">
          Bem-vindo ao Moto Match 
        </h1>

        <p className="mt-2 text-gray-600">
          Seu assistente pessoal para encontrar seu novo Motorola. 
        </p>
        <Button
          asChild
          className="relative mt-6 overflow-hidden rounded-lg text-white font-semibold
             bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500
             bg-[length:200%_200%] animate-gradient-move
             transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <Link href="/chat" className="px-6 py-2 block">
            Começar a buscar
          </Link>
        </Button>
      </div>
    </main>
  );
}
