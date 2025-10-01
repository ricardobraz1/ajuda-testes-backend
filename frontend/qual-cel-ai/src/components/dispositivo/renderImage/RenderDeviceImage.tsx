import Image from "next/image";

type RenderDeviceImageProps = {
  title: string;
  imageUrl?: string; // A imagem é opcional
};

export function RenderDeviceImage({ title, imageUrl }: RenderDeviceImageProps) {
  return (
    <div className="flex flex-col items-center lg:sticky lg:top-24 self-start">
      <h1 className="text-4xl font-bold tracking-tight text-center mb-6">
        {title}
      </h1>
      {imageUrl ? (
        <div className="relative w-full max-w-md aspect-[3/4] rounded-lg overflow-hidden shadow-xl bg-background">
          <Image
            src={imageUrl}
            alt={title}
            fill
            priority
            className="object-contain p-4"
            sizes="(max-width: 768px) 100vw, 600px"
          />
        </div>
      ) : (
        <div className="flex items-center justify-center w-full max-w-md aspect-[3/4] rounded-lg shadow-xl bg-muted">
          <p className="text-muted-foreground">Sem imagem deste disponível</p>
        </div>
      )}
    </div>
  );
}
