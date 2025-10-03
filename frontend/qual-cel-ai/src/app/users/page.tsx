"use client";

import { useEffect, useState } from "react";
import { backApi } from "../../services/api";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Pencil, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { UserAuth, UserCadastroAdm } from "../../types/user";
import { Input } from "@/components/ui/input";
import { formatCelular } from "../../utils/masks";
import { useRouter } from "next/navigation";
import { useAuth } from "../../hooks/useAuth";
import Link from "next/link";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";

type SortOrder = "asc" | "desc";

export default function UsersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState<UserCadastroAdm[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] =
    useState<keyof UserCadastroAdm>("username");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [successMessage] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const usersPerPage = 20;

  useProtectedRoute(["0", "2"]); // apenas admin e suporte podem acessar

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await backApi.get<UserCadastroAdm[]>("/users/");
      setUsers(res.data);
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchUsers();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este usuário?")) return;
    try {
      await backApi.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.idUsuario !== id));
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };

  // const handleUserAdded = (newUser: UserCadastroAdm) => {
  //   setUsers((prev) => [...prev, newUser]);
  // setSuccessMessage("Usuário cadastrado com sucesso! ✅");
  // setTimeout(() => setSuccessMessage(null), 4000);
  // };

  // Filtrar e ordenar
  const filteredUsers = users.filter((u) =>
    [u.username, u.nome, u.email].some((field) =>
      field.toLowerCase().includes(search.toLowerCase())
    )
  );

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const valA = a[sortColumn];
    const valB = b[sortColumn];

    if (typeof valA === "string" && typeof valB === "string") {
      return sortOrder === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    }
    return 0;
  });

  const paginatedUsers = sortedUsers.slice(
    (page - 1) * usersPerPage,
    page * usersPerPage
  );
  const totalPages = Math.ceil(sortedUsers.length / usersPerPage);

  const toggleSort = (column: keyof UserCadastroAdm) => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }
  };

  // Funções de permissão
  const canEdit = (currentUser: UserAuth | null, target: UserCadastroAdm) => {
    if (!currentUser) return false;

    if (currentUser.tipo === "0") return true; // Admin pode editar todos
    if (currentUser.tipo === "2" && target.tipo === "1") return true; // Suporte só edita usuário comum

    return false;
  };

  const canDelete = (currentUser: UserAuth | null) => {
    if (!currentUser) return false;
    return currentUser.tipo === "0"; // Só admin pode excluir
  };

  // Loading global: espera o hook auth carregar
  if (authLoading) return <p>Carregando...</p>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-xl font-bold mb-4">Usuários</h1>

      <Input
        placeholder="Pesquisar por username, nome ou email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 max-w-sm"
      />

      {successMessage && (
        <div className="mb-4 w-full rounded-md bg-green-50 border border-green-300 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold"></h1>

        {/*
        <AddUserModal onUserAdded={handleUserAdded} />
      */}

        <Button asChild className="ml-auto">
          <Link href="/users/addUser">Adicionar Usuário</Link>
        </Button>
      </div>

      {loading ? (
        <p>Carregando usuários...</p>
      ) : (
        <>
          {/* Desktop */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  {["username", "nome", "email", "celular", "tipo"].map(
                    (col) => (
                      <TableHead
                        key={col}
                        className="cursor-pointer select-none"
                        onClick={() => toggleSort(col as keyof UserCadastroAdm)}
                      >
                        <div className="flex items-center gap-1">
                          {col === "username"
                            ? "Username"
                            : col === "nome"
                            ? "Nome"
                            : col === "email"
                            ? "Email"
                            : col === "celular"
                            ? "Celular"
                            : "Tipo"}
                          {sortColumn === col &&
                            (sortOrder === "asc" ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            ))}
                        </div>
                      </TableHead>
                    )
                  )}
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUsers.map((item) => (
                  <TableRow key={item.idUsuario}>
                    <TableCell>{item.username}</TableCell>
                    <TableCell>{item.nome}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell>{formatCelular(item.celular)}</TableCell>
                    <TableCell>
                      {item.tipo === "0"
                        ? "Administrador"
                        : item.tipo === "1"
                        ? "Usuário"
                        : "Suporte"}
                    </TableCell>
                    <TableCell className="flex gap-2">
                      {/* Editar */}
                      {canEdit(user, item) && (
                        <Button asChild variant="outline" size="icon">
                          <Link href={`/users/editUser/${item.idUsuario}`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                      )}

                      {/* Excluir */}
                      {canDelete(user) && (
                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={() => handleDelete(item.idUsuario)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile */}
          <div className="grid gap-4 md:hidden">
            {paginatedUsers.map((item) => (
              <Card key={item.idUsuario} className="p-4">
                <p className="font-bold">{item.username}</p>
                <p>{item.nome}</p>
                <p className="text-sm text-muted-foreground">{item.email}</p>
                <p>{formatCelular(item.celular)}</p>
                <span className="text-xs">
                  {item.tipo === "0"
                    ? "Administrador"
                    : item.tipo === "1"
                    ? "Usuário"
                    : "Suporte"}
                </span>
                <div className="flex gap-2 mt-2">
                  {canEdit(user, item) && (
                    <Button asChild variant="outline" size="icon">
                      <Link href={`/users/editUser/${item.idUsuario}`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                  )}
                  {canDelete(user) && (
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDelete(item.idUsuario)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* Paginação */}
          <Pagination className="mt-4">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                />
              </PaginationItem>
              <span className="px-4">
                Página {page} de {totalPages}
              </span>
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </>
      )}
    </div>
  );
}
