import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <main className="container mx-auto flex min-h-screen items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800">Bem-vindo ao QualCel AI</h1>
        <p className="mt-2 text-gray-600">
          Seu assistente pessoal para encontrar seu novo Motorola.
        </p>
        <Button asChild className="mt-6">
          <Link href="/chat">Começar a procurar</Link>
        </Button>
      </div>
    </main>
  );
}