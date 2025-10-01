import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Bem-vindo ao{" "}
          <span className="bg-gradient-to-r from-pink-500 to-blue-500 bg-clip-text text-transparent">
            Moto Match!
          </span>
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Seu assistente pessoal que te ajuda a dar{" "}
          <span className="bg-gradient-to-r from-pink-500 to-blue-500 bg-clip-text text-transparent">
            {" "}
            Match
          </span>{" "}
          com seu futuro
          <span className="bg-gradient-to-r from-pink-500 to-blue-500 bg-clip-text text-transparent">
            {" "}
            Motorola
          </span>{" "}
          .
        </p>
      </div>

      <div className="flex flex-col items-center gap-8 sm:flex-row">
        {/* Card do chat */}
        <Link href="/chat" className="group block">
          <div
            className="flex flex-col h-120 w-80 overflow-hidden rounded-2xl p-6 text-white shadow-lg
                          bg-gradient-to-b from-pink-400 to-blue-500
                          transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-105"
          >
            <h2 className="text-2xl font-bold">
              Escolha seu novo Motorola aqui!
            </h2>
            <div className="flex flex-grow items-center justify-center">
              <svg
                width="120"
                height="220"
                viewBox="0 0 120 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="opacity-40 transition-all duration-300 group-hover:opacity-60 rotate-6 group-hover:rotate-12"
              >
                <rect
                  x="2"
                  y="2"
                  width="116"
                  height="216"
                  rx="25"
                  stroke="white"
                  strokeWidth="4"
                />
                <path
                  d="M60 35 L48 55 C48 65, 72 65, 72 55 L60 35 Z"
                  fill="white"
                />
              </svg>
            </div>
          </div>
        </Link>

        {/* Card 2 */}
        <div
          className="group flex flex-col h-120 w-80 cursor-pointer overflow-hidden rounded-2xl p-6 text-white shadow-lg
                        bg-gradient-to-b from-yellow-400 via-orange-400 to-pink-500
                        transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-105"
        >
          <h2 className="text-2xl font-bold">Veja seus Motos favoritos</h2>
          <div className="flex flex-grow items-center justify-center">
            <svg
              width="120"
              height="220"
              viewBox="0 0 120 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="opacity-40 transition-all duration-300 group-hover:opacity-60 -rotate-6 group-hover:-rotate-12"
            >
              <rect
                x="2"
                y="2"
                width="116"
                height="216"
                rx="25"
                stroke="white"
                strokeWidth="4"
              />
              <path
                d="M60 95C50 85 40 90 40 100C40 110 60 130 60 130C60 130 80 110 80 100C80 90 70 85 60 95Z"
                fill="white"
              />
            </svg>
          </div>
        </div>
      </div>
    </main>
  );
}
