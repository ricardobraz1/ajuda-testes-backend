import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PhoneSpecs } from "@/types/phones";
import { formatSpec } from "@/utils/formatSpecs";

type DeviceSpecsProps = {
  specs: PhoneSpecs;
};

export function DeviceSpecs({ specs }: DeviceSpecsProps) {
  return (
    <Card className="shadow-xl border">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">
          Especificações Técnicas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(specs).map(([key, value]) => {
            // Renderiza apenas se o valor existir
            if (!value) return null;

            // Chama a função para obter os dados formatados
            const { label, formattedValue } = formatSpec(key, value);

            return (
              <div key={key}>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2">
                  <span className="font-medium text-muted-foreground">
                    {label} {/* Usa o rótulo traduzido */}
                  </span>
                  <span className="text-foreground font-semibold">
                    {formattedValue} {/* Usa o valor formatado */}
                  </span>
                </div>
                <Separator />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
