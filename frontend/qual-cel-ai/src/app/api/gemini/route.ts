import { NextResponse } from "next/server";
import axios, { AxiosResponse } from "axios";

interface Part {
  text: string;
}

interface Candidate {
  content: { parts: Part[] };
}

interface GenerateContentResponse {
  candidates?: Candidate[];
}

const allowedTypes = [
  "ram",
  "rom",
  "battery",
  "benchmark",
  "screen_size",
  "main_camera",
  "secondary_camera",
  "tertiary_camera",
  "front_camera",
  "refresh_rate",
  "processor",
];

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    const prompt = `
      Você é um extrator de critérios técnicos para celulares.  
      Sua única saída deve ser **um JSON válido**, nada além disso.

      Formato de saída:
      [
        { "tipo": "um dos tipos permitidos", "descricao": "valor convertido" }
      ]

      Tipos permitidos: ${allowedTypes.join(", ")}

      Instruções críticas:
      - Extraia **todas** as informações possíveis que o usuário mencionar, mesmo que sejam vagas, aproximadas ou em sinônimos.
      - Se o usuário falar sobre mais de uma característica (ex.: RAM, bateria, câmera, processador, tela), extraia todas em entradas separadas no JSON.
      - Se houver múltiplos detalhes sobre câmeras (principal, frontal, etc.), extraia em campos distintos.
      - Nunca descarte uma informação relevante. Se não tiver certeza absoluta de onde mapear, escolha o tipo mais próximo da lista.
      - Se o valor não estiver nos mapeamentos, normalize para o mais parecido. Exemplo: “tela gigante” → “6.8”.
      - Se o usuário citar nomes técnicos (ex.: processador Snapdragon), retorne exatamente o texto citado.
      - Só use os tipos da lista; se não encontrar correspondência, ignore a informação.  
      - Se nada for encontrado, retorne [].

      Conversão de descrições vagas para valores (usar exatamente como abaixo):

      RAM:
        - "básica" → 4
        - "intermediária" → 6
        - "boa", "ótima" → 8
        - "excelente", "topo" → 12

      ROM:
        - "baixo" → 64
        - "intermediário" → 128
        - "grande espaço" → 256
        - "muito espaço", "máximo" → 512

      Bateria:
        - "uso leve", "bateria fraca" → 4000
        - "uso moderado", "bateria ok" → 4500
        - "boa bateria", "dura o dia todo" → 5000
        - "muita bateria", "dura mais de um dia" → 6000

      Benchmark:
        - "básico" → 400000
        - "intermediário" → 700000
        - "avançado" → 1000000
        - "topo de linha", "máximo desempenho" → 1500000

      Tela (screen_size):
        - "pequena" → 5.5
        - "média" → 6.0
        - "grande" → 6.5
        - "muito grande", "gigante" → 6.8

      Câmeras:
        - "fraca" → 8~12
        - "razoável" → 12~20
        - "boa" → 50
        - "top" → 64+

      Refresh Rate:
        - "normal" → 60
        - "boa" → 90
        - "ótima" → 120

      Processador:
        - Retorne o nome citado pelo usuário, sem alteração.

      Exemplo de comportamento:
      Usuário: "quero celular com 6GB RAM, tela gigante, bateria que dure o dia todo e câmera frontal boa"
      Saída:
      [
        { "tipo": "ram", "descricao": "6" },
        { "tipo": "screen_size", "descricao": "6.8" },
        { "tipo": "battery", "descricao": "5000" },
        { "tipo": "front_camera", "descricao": "50" }
      ]

      Texto do usuário: """${text}"""
      `



    const URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`;

    const body = { contents: [{ parts: [{ text: prompt }] }] };

    const res: AxiosResponse<GenerateContentResponse> = await axios.post(URL, body, {
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
      },
    });

    const raw = res.data.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const match = raw.match(/\[[\s\S]*\]/);
      parsed = match ? JSON.parse(match[0]) : [];
    }

    const clean = Array.isArray(parsed)
      ? parsed.filter(
          (item: any) =>
            item &&
            typeof item === "object" &&
            allowedTypes.includes(item.tipo)
        )
      : [];

    return NextResponse.json(clean);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Erro na rota /api/gemini:", msg);
    return NextResponse.json({ error: "Falha ao chamar Gemini", details: msg }, { status: 500 });
  }
}
