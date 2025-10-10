import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 pt-16">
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
          </span>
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
                height="250"
                viewBox="0 0 120 250"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="opacity-40 transition-all duration-300 group-hover:opacity-60 rotate-6 group-hover:rotate-12"
              >
                <rect
                  x="2"
                  y="2"
                  width="116"
                  height="246"
                  rx="25"
                  stroke="white"
                  strokeWidth="4"
                />
                <g transform="translate(39, 87.5) scale(0.9)">
                  <path
                    d="m 22.474,0 c 12.579,0 22.481,10.134 22.481,22.477 0,12.416 -10.067,22.478 -22.481,22.478 C 10.062,44.956 0,34.893 0,22.478 0,10.061 10.062,0 22.474,0 M 22.424,27.191 16.137,6.329 7.9959995,33.039 h 1.527 c 0,0 1.0270005,-4.646 2.6970005,-7.421 0.909,-1.507 2.31,-2.739 4.183,-2.705 1.319,0.026 2.462,0.747 3.889,2.743 0.858,1.195 2.179,4.244 2.179,4.244 0,0 1.322,-3.045 2.183,-4.244 1.423,-1.996 2.566,-2.717 3.889,-2.743 1.871,-0.034 3.275,1.198 4.18,2.708 1.671,2.771 2.697,7.418 2.697,7.418 h 1.531 l -8.146,-26.71 -6.286,20.862 -0.045,0.037 -0.05,-0.037 z"
                    fill="white"
                  />
                </g>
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
          <Link href="/favoritos" className="group block">
            <div className="flex flex-grow items-center justify-center">
              <svg
                width="120"
                height="250"
                viewBox="0 0 120 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="opacity-40 transition-all duration-300 group-hover:opacity-60 -rotate-6 group-hover:rotate-12"
              >
                <rect
                  x="2"
                  y="2"
                  width="116"
                  height="226"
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
          </Link>
        </div>
      </div>
    </main>
  );
}
