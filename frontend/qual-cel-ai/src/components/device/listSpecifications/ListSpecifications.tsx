import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PhoneSpecs } from "@/types/phones";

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
          {Object.entries(specs).map(([key, value]) =>
            // Renderiza apenas se o valor existir
            value ? (
              <div key={key}>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2">
                  <span className="font-medium capitalize text-muted-foreground">
                    {key.replace(/_/g, " ")}
                  </span>
                  <span className="text-foreground">{String(value)}</span>
                </div>
                <Separator />
              </div>
            ) : null
          )}
        </div>
      </CardContent>
    </Card>
  );
}
