"use client";

import { useParams } from "next/navigation";
import { useDispositivosContext } from "@/components/dispositivosProvider/dispositivosProvider";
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
import { ListComments } from "@/components/device/comments/ListComments";
import { RenderDeviceImage } from "@/components/device/renderImage/RenderDeviceImage";
import { DeviceSpecs } from "@/components/device/listSpecifications/ListSpecifications";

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

      {/* Foto e especificacoes do aparelho */}
      <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12">
        <RenderDeviceImage
          title={dispositivo.title}
          imageUrl={dispositivo.imageUrl}
        />
        <DeviceSpecs specs={dispositivo.specs} />
      </div>

      {/* comentarios */}
      <div className="mt-16">
        <ListComments />
      </div>
    </main>
  );
}
