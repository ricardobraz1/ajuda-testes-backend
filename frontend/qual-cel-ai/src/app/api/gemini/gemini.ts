import axios from "axios";
import type { CriterioPesquisa } from "@/types/phones";

export async function callGeminiToFilters(text: string): Promise<CriterioPesquisa[]> {
  const res = await axios.post<CriterioPesquisa[]>("/api/gemini", { text });
  return res.data;
}
