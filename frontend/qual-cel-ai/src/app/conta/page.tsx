"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { backApi } from "@/services/api";
import axios from "axios";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

// Schemas de Validação
const profileFormSchema = z.object({
  nome: z.string(),
  email: z.string(),
  celular: z
    .string()
    .regex(
      /^\d{11,15}$/,
      "O celular deve conter apenas números, com DDD (11 a 15 dígitos)."
    ),
  tipo: z.string(),
  username: z
    .string()
    .min(4, "Username deve ter no mínimo 4 caracteres")
    .max(45, "Username deve ter no máximo 45 caracteres")
    .regex(
      /^[a-zA-Z0-9._]+$/,
      "Username só pode conter letras, números, '.' ou '_'."
    ),
});

const passwordFormSchema = z
  .object({
    oldPassword: z.string().min(1, "Senha atual é obrigatória"),
    newPassword: z
      .string()
      .min(8, "A nova senha deve ter no mínimo 8 caracteres")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/,
        "A senha precisa de 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial."
      ),
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: "A nova senha não pode ser igual à antiga.",
    path: ["newPassword"],
  });

type ProfileFormData = z.infer<typeof profileFormSchema>;
type PasswordFormData = z.infer<typeof passwordFormSchema>;

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, refreshUser, logout } = useAuth();

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfileForm,
    setError: setProfileError,
    formState: { errors: profileErrors, isSubmitting: isSubmittingProfile },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
  });
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    setError: setPasswordError,
    formState: { errors: passwordErrors, isSubmitting: isSubmittingPassword },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordFormSchema),
  });

  useEffect(() => {
    if (user) {
      resetProfileForm({
        username: user.username,
        nome: user.nome,
        email: user.email,
        celular: user.celular,
        tipo: user.tipo,
      });
    }
  }, [user, resetProfileForm]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  const onUpdateProfile = async (data: ProfileFormData) => {
    try {
      await backApi.put(`/usuarios/${user!.idUsuario}`, data);
      await refreshUser();
      toast.success("Perfil atualizado com sucesso!");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const responseData = error.response.data;
        if (responseData.fieldErrors) {
          Object.keys(responseData.fieldErrors).forEach((field) => {
            setProfileError(field as keyof ProfileFormData, {
              type: "server",
              message: responseData.fieldErrors[field],
            });
          });
          toast.error("Por favor, corrija os erros indicados no formulário.");
        } else if (responseData.error) {
          toast.error(responseData.error);
        } else {
          toast.error("Não foi possível atualizar o perfil. Tente novamente.");
        }
      }
    }
  };

  const onUpdatePassword = async (data: PasswordFormData) => {
    try {
      await backApi.patch(`/usuarios/${user!.idUsuario}`, {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });
      resetPasswordForm();
      toast.success("Senha alterada com sucesso!");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const responseData = error.response.data;
        if (responseData.fieldErrors) {
          Object.keys(responseData.fieldErrors).forEach((field) => {
            setPasswordError(field as keyof PasswordFormData, {
              type: "server",
              message: responseData.fieldErrors[field],
            });
          });
          toast.error("Por favor, corrija os erros indicados no formulário.");
        } else if (responseData.error) {
          toast.error(responseData.error);
        } else {
          toast.error("Erro ao alterar a senha. Tente novamente.");
        }
      }
    }
  };

  const onDeleteAccount = async () => {
    try {
      await backApi.delete("/usuarios/me");
      await logout();
      router.push("/");
      toast.success("Sua conta foi apagada.");
    } catch {
      toast.error("Não foi possível apagar sua conta no momento.");
    }
  };

  if (loading || !user) {
    return (
      <main className="container flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] w-full flex items-center justify-center bg-muted/40 p-4 md:p-6">
      <div className="w-full max-w-4xl space-y-8">
        <h1 className="text-3xl font-bold text-center sm:text-left">
          Minha Conta
        </h1>

        <form onSubmit={handleProfileSubmit(onUpdateProfile)}>
          <Card>
            <CardHeader>
              <CardTitle>Perfil</CardTitle>
              <CardDescription>
                Suas informações de perfil. Alguns dados não podem ser
                alterados.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome</Label>
                  <Input id="nome" {...registerProfile("nome")} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    {...registerProfile("email")}
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input id="username" {...registerProfile("username")} />
                  {profileErrors.username && (
                    <p className="mt-1 text-sm text-red-500">
                      {profileErrors.username.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="celular">Celular</Label>
                  <Input
                    id="celular"
                    {...registerProfile("celular")}
                    placeholder="92912345678"
                  />
                  {profileErrors.celular && (
                    <p className="mt-1 text-sm text-red-500">
                      {profileErrors.celular.message}
                    </p>
                  )}
                </div>
              </div>
              <Input type="hidden" {...registerProfile("tipo")} />
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button type="submit" disabled={isSubmittingProfile}>
                {isSubmittingProfile && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Salvar Alterações
              </Button>
            </CardFooter>
          </Card>
        </form>

        <form onSubmit={handlePasswordSubmit(onUpdatePassword)}>
          <Card>
            <CardHeader>
              <CardTitle>Alterar Senha</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="oldPassword">Senha Atual</Label>
                <div className="relative">
                  <Input
                    id="oldPassword"
                    type={showOldPassword ? "text" : "password"}
                    {...registerPassword("oldPassword")}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowOldPassword((prev) => !prev)}
                    aria-label={
                      showOldPassword ? "Esconder senha" : "Mostrar senha"
                    }
                  >
                    {showOldPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {passwordErrors.oldPassword && (
                  <p className="mt-1 text-sm text-red-500">
                    {passwordErrors.oldPassword.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">Nova Senha</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    {...registerPassword("newPassword")}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? "Esconder senha" : "Mostrar senha"
                    }
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="mt-1 text-sm text-red-500">
                    {passwordErrors.newPassword.message}
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button type="submit" disabled={isSubmittingPassword}>
                {isSubmittingPassword && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Redefinir Senha
              </Button>
            </CardFooter>
          </Card>
        </form>

        <Card className="border-red-500">
          <CardHeader>
            <CardTitle className="text-red-600">Zona de Perigo</CardTitle>
            <CardDescription>
              A ação de apagar sua conta é irreversível.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Apagar Minha Conta</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Você tem certeza absoluta?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Isso irá apagar
                    permanentemente sua conta e remover seus dados de nossos
                    servidores.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={onDeleteAccount}>
                    Sim, apagar conta
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
