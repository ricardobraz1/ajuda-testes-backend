"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
} from "@/components/ui/sheet";
import { HiOutlineMenu, HiChevronDown } from "react-icons/hi";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/cadastro";

  const { user, loading, logout } = useAuth();

  const [isGestaoMenuOpen, setIsGestaoMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const gestaoMenuRef = useRef<HTMLLIElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
    } catch (err) {
      console.error("Erro ao sair:", err);
    }
  };

  // Fechar menus ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        gestaoMenuRef.current &&
        !gestaoMenuRef.current.contains(event.target as Node)
      ) {
        setIsGestaoMenuOpen(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 h-16">
        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-bold bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 bg-clip-text text-transparent"
        >
          Moto Match!
        </Link>

        {!isAuthPage && (
          <>
            {/* Links Desktop */}
            <ul className="hidden md:flex gap-6 items-center">
              {/* Gestão - admin only */}
              {user && (user?.tipo === "0" || user.tipo === "2") && (
                <li
                  ref={gestaoMenuRef}
                  className="relative cursor-pointer"
                  onClick={() => setIsGestaoMenuOpen((prev) => !prev)}
                >
                  <div className="flex items-center gap-1 text-black font-semibold hover:underline">
                    Gestão
                    <HiChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isGestaoMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                  {isGestaoMenuOpen && (
                    <ul className="absolute top-full mt-1 left-0 w-40 bg-white border rounded shadow-md">
                      <li>
                        <Link
                          href="/admin"
                          className="block px-4 py-2 hover:bg-gray-100"
                        >
                          Dashboard
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/admin/users"
                          className="block px-4 py-2 hover:bg-gray-100"
                        >
                          Usuários
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/admin/dispositivos"
                          className="block px-4 py-2 hover:bg-gray-100"
                        >
                          Produtos
                        </Link>
                      </li>
                    </ul>
                  )}
                </li>
              )}
            </ul>

            {/* Área do usuário + botão sair */}
            <div className="hidden md:flex items-center gap-4">
              {!loading &&
                (user ? (
                  <>
                    <div ref={userMenuRef} className="relative">
                      <button
                        className="font-semibold text-black hover:underline"
                        onClick={() => setIsUserMenuOpen((prev) => !prev)}
                      >
                        {user.username}{" "}
                        <HiChevronDown className="inline h-4 w-4" />
                      </button>
                      {isUserMenuOpen && (
                        <ul className="absolute right-0 mt-1 w-48 bg-white border rounded shadow-md">
                          <li>
                            <Link
                              href="/conta"
                              className="block px-4 py-2 hover:bg-gray-100"
                            >
                              Informações pessoais
                            </Link>
                          </li>
                        </ul>
                      )}
                    </div>
                    <Button
                      className="bg-black text-white font-semibold hover:scale-105 active:scale-95"
                      onClick={handleLogout}
                    >
                      Sair
                    </Button>
                  </>
                ) : (
                  <Button
                    className="bg-black text-white font-semibold hover:scale-105 active:scale-95"
                    onClick={() => router.push("/login")}
                  >
                    Login / SignUp
                  </Button>
                ))}
            </div>

            {/* Menu Mobile */}
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost">
                    <HiOutlineMenu size={24} />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-64">
                  <SheetHeader>
                    <h2 className="text-lg font-bold mb-4">Menu</h2>
                  </SheetHeader>
                  <ul className="flex flex-col gap-4">
                    {/* Gestão Mobile */}
                    {user && (user?.tipo === "0" || user.tipo === "2") && (
                      <li>
                        <span className="font-semibold">Gestão</span>
                        <ul className="ml-4 mt-2 flex flex-col gap-2">
                          <li>
                            <Link href="/admin" className="text-black">
                              Dashboard
                            </Link>
                          </li>
                          <li>
                            <Link href="/admin/users" className="text-black">
                              Usuários
                            </Link>
                          </li>
                          <li>
                            <Link href="/admin/dispositivos" className="text-black">
                              Produtos
                            </Link>
                          </li>
                        </ul>
                      </li>
                    )}

                    {/* Favoritos */}
                    <li>
                      <Link
                        href="/favoritos"
                        className="text-black font-semibold"
                      >
                        Favoritos
                      </Link>
                    </li>

                    {/* Usuário Mobile */}
                    <li>
                      {!loading &&
                        (user ? (
                          <>
                            <span className="font-semibold">
                              {user.username}
                            </span>
                            <ul className="ml-4 mt-2 flex flex-col gap-2">
                              <li>
                                <Link
                                  href="/informacoes-pessoais"
                                  className="text-black"
                                >
                                  Informações pessoais
                                </Link>
                              </li>
                            </ul>
                            <Button
                              className="bg-black text-white font-semibold hover:scale-105 active:scale-95 mt-2"
                              onClick={handleLogout}
                            >
                              Sair
                            </Button>
                          </>
                        ) : (
                          <Button
                            className="bg-black text-white font-semibold hover:scale-105 active:scale-95"
                            onClick={() => router.push("/login")}
                          >
                            Login
                          </Button>
                        ))}
                    </li>
                  </ul>
                </SheetContent>
              </Sheet>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
