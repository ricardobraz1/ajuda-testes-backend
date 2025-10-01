"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useDispositivosContext } from "@/components/dispositivosProvider/dispositivosProvider";

import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ListComments } from "@/components/comments/ListComments";

export default function DispositivoDetalhes() {
  const { dispositivos, isLoading, isError } = useDispositivosContext();
  const params = useParams();
  const idDispositivo = params?.dispositivo as string;

  const dispositivo = dispositivos.find((d) => d.id === idDispositivo);

  // Primeiro caso: ainda carregando
  if (isLoading) {
    return (
      <main className="container py-16 flex flex-col items-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-3 text-muted-foreground">Carregando dispositivo...</p>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-xl" />
        </div>
      </main>
    );
  }

  // Segundo caso: erro real (mas só se não estiver carregando)
  if (isError) {
    return (
      <main className="container py-16 flex justify-center">
        <Alert variant="destructive" className="max-w-lg">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>
            Não foi possível carregar os detalhes do dispositivo.
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  // Terceiro caso: terminou de carregar, mas o dispositivo não existe
  if (!dispositivo) {
    return (
      <main className="container py-16 flex justify-center">
        <Alert variant="default" className="max-w-lg">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle>Não encontrado</AlertTitle>
          <AlertDescription>
            O dispositivo solicitado não foi localizado.
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  return (
    <main className="container py-12">
      {/* Breadcrumb */}
      <div className="mb-10 ml-5">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/chat">Chat</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink className="font-semibold">
                {dispositivo.title}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Conteúdo principal */}
      <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Imagem */}
        <div className="flex flex-col items-center lg:sticky lg:top-24 self-start">
          <h1 className="text-4xl font-bold tracking-tight text-center mb-6">
            {dispositivo.title}
          </h1>
          {dispositivo.imageUrl ? (
            <div className="relative w-full max-w-md aspect-[3/4] rounded-lg overflow-hidden shadow-xl bg-background">
              <Image
                src={dispositivo.imageUrl}
                alt={dispositivo.title}
                fill
                priority
                className="object-contain p-4"
                sizes="(max-width: 768px) 100vw, 600px"
              />
            </div>
          ) : (
            <p className="text-muted-foreground">Sem imagem disponível</p>
          )}
        </div>

        {/* Especificações */}
        <Card className="shadow-xl border">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">
              Especificações Técnicas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(dispositivo.specs).map(([key, value]) =>
                value ? (
                  <div key={key}>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2">
                      <span className="font-medium capitalize text-muted-foreground">
                        {key.replace(/_/g, " ")}
                      </span>
                      <span className="text-foreground">{value}</span>
                    </div>
                    <Separator />
                  </div>
                ) : null
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      {/* comentarios */}
      <div className="mt-16">
        <ListComments />
      </div>
    </main>
  );
}
