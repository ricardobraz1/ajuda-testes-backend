"use client";

import type { PhoneItem } from "@/types/phones";
import { ListComments } from "@/components/dispositivo/comments/ListComments";
import { RenderDeviceImage } from "@/components/dispositivo/renderImage/RenderDeviceImage";
import { DeviceSpecs } from "@/components/dispositivo/listSpecifications/ListSpecifications";
import { AppBreadcrumb, PathItem } from "@/components/layout/AppBreadcrumb";

type DispositivoDetalhesViewProps = {
  dispositivo: PhoneItem;
};

export function DispositivoDetalhesView({
  dispositivo,
}: DispositivoDetalhesViewProps) {
  const pathItems: PathItem[] = [
    { label: "Home", href: "/" },
    { label: "Chat", href: "/chat" },
    { label: dispositivo.title, href: undefined },
  ];

  return (
    <main className="container py-12">
      <AppBreadcrumb items={pathItems} />

      <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12">
        <RenderDeviceImage
          title={dispositivo.title}
          imageUrl={dispositivo.imageUrls[0]}
        />
        <DeviceSpecs specs={dispositivo.specs} />
      </div>

      <div className="mt-16">
        <ListComments />
      </div>
    </main>
  );
}
