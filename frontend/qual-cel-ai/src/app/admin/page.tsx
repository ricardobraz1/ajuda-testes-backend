"use client";

import { useMemo, type ElementType } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Loader2,
  Users,
  Smartphone,
  ShieldCheck,
  LifeBuoy,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminOverview } from "@/services/admin.service";
import { UserGrowthChart } from "./_components/UserGrowthChart";
import type { AdminOverviewMetrics } from "@/types/admin";
import { HorizontalBarChart } from "./_components/HorizontalBarChart";

const numberFormatter = new Intl.NumberFormat("pt-BR");

type MetricCardConfig = {
  label: string;
  value: number;
  icon: ElementType;
  gradient: string;
};

function buildMetricCards(metrics: AdminOverviewMetrics): MetricCardConfig[] {
  return [
    {
      label: "Total de usuários",
      value: metrics.totals.usuarios,
      icon: Users,
      gradient: "from-sky-500 to-blue-600",
    },
    {
      label: "Dispositivos cadastrados",
      value: metrics.totals.dispositivos,
      icon: Smartphone,
      gradient: "from-amber-400 to-orange-500",
    },
    {
      label: "Administradores",
      value: metrics.totals.admins,
      icon: ShieldCheck,
      gradient: "from-emerald-400 to-teal-500",
    },
    {
      label: "Equipe de suporte",
      value: metrics.totals.suporte,
      icon: LifeBuoy,
      gradient: "from-rose-400 to-pink-500",
    },
  ];
}

export default function AdminDashboardPage() {
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: getAdminOverview,
  });

  const cards = useMemo(() => (data ? buildMetricCards(data) : []), [data]);
  const topFavorites = useMemo(
    () =>
      data?.favorites.top.map((item) => ({
        label: item.title,
        value: item.favorites,
      })) ?? [],
    [data]
  );
  const leastFavorites = useMemo(
    () =>
      data?.favorites.bottom.map((item) => ({
        label: item.title,
        value: item.favorites,
      })) ?? [],
    [data]
  );

  const isBusy = isLoading || isRefetching;

  return (
    <main className="min-h-screen bg-[#f5f3f1] px-6 py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-[#001428]">DashBoard</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            Acompanhe a evolução da base de dados, veja a evolução do desempenho
            de dispositivos e dos usuarios a partir deste painel.
          </p>
        </header>

        {isError && (
          <Card className="border-rose-200 bg-rose-50 text-rose-700">
            <CardContent className="flex items-center justify-between gap-4 py-6">
              <div>
                <h2 className="font-semibold">
                  Não foi possível carregar os indicadores.
                </h2>
                <p className="text-sm text-rose-600">
                  Verifique sua conexão ou tente novamente em instantes.
                </p>
              </div>
              <button
                onClick={() => refetch()}
                className="rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-600"
              >
                Tentar novamente
              </button>
            </CardContent>
          </Card>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {(isBusy && !data ? Array.from({ length: 4 }) : cards).map(
            (item, index) => {
              if (!data) {
                return (
                  <Card
                    key={`skeleton-${index}`}
                    className="animate-pulse border border-transparent bg-white/70"
                  >
                    <CardContent className="flex flex-col gap-4 py-6">
                      <div className="h-10 w-10 rounded-full bg-gray-200" />
                      <div className="h-4 w-24 rounded bg-gray-200" />
                      <div className="h-6 w-32 rounded bg-gray-200" />
                    </CardContent>
                  </Card>
                );
              }

              // Ajuste aqui: garante que item é MetricCardConfig
              const typedItem = item as MetricCardConfig;
              const Icon = typedItem.icon;

              return (
                <Card
                  key={typedItem.label}
                  className="border border-white bg-white shadow-sm transition-shadow hover:shadow-lg"
                >
                  <CardContent className="flex flex-col gap-4 py-6">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${typedItem.gradient} text-white`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">
                      {typedItem.label}
                    </span>
                    <span className="text-3xl font-bold text-[#001428]">
                      {numberFormatter.format(typedItem.value)}
                    </span>
                  </CardContent>
                </Card>
              );
            }
          )}
        </section>

        <section>
          <Card className="border border-white bg-white shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-[#001428]">
                Evolução da base de usuários
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Total acumulado de usuários cadastrados mês a mês.
              </p>
            </CardHeader>
            <CardContent>
              {isBusy && !data ? (
                <div className="flex h-64 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
                </div>
              ) : (
                <UserGrowthChart data={data?.timeline ?? []} />
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="border border-white bg-white shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-[#001428]">
                Top 10 dispositivos mais favoritados
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Popularidade com base no volume total de favoritos.
              </p>
            </CardHeader>
            <CardContent>
              {isBusy && !data ? (
                <div className="flex h-64 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
                </div>
              ) : (
                <HorizontalBarChart
                  data={topFavorites}
                  emptyMessage="Ainda não há favoritos suficientes para exibir este ranking."
                />
              )}
            </CardContent>
          </Card>

          <Card className="border border-white bg-white shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-[#001428]">
                10 dispositivos menos favoritados
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Equipamentos com menor engajamento em favoritos.
              </p>
            </CardHeader>
            <CardContent>
              {isBusy && !data ? (
                <div className="flex h-64 items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
                </div>
              ) : (
                <HorizontalBarChart
                  data={leastFavorites}
                  emptyMessage="Nenhum dispositivo com favoritos registrados até o momento."
                  barClassName="bg-gradient-to-r from-indigo-400 to-blue-500"
                />
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
