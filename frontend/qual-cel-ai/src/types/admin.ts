export interface AdminTotals {
  usuarios: number;
  dispositivos: number;
  admins: number;
  suporte: number;
}

export interface UsersTimelinePoint {
  month: string;
  total: number;
}

export interface AdminOverviewMetrics {
  totals: AdminTotals;
  timeline: UsersTimelinePoint[];
}

