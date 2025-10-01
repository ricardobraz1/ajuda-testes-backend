import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const fakeData = [
  {
    id: 1,
    author: "Juliana Reis",
    text: "A tela é o ponto forte, sem dúvidas. Cores vibrantes e o brilho é excelente até mesmo sob o sol. A performance também não decepciona em tarefas do dia a dia.",
    timestamp: "1 dia atrás",
  },
  {
    id: 2,
    author: "Ricardo Mendes",
    text: "Para quem busca um aparelho para fotografia, este é uma ótima pedida. O modo noturno me surpreendeu positivamente. A bateria poderia ser um pouco melhor, mas dura o dia.",
    timestamp: "3 dias atrás",
  },
  {
    id: 3,
    author: "Beatriz Lima",
    text: "Design muito elegante e confortável de segurar. O sistema operacional é fluido e sem travamentos. Recomendo!",
    timestamp: "5 dias atrás",
  },
  {
    id: 4,
    author: "Fernando Gomes",
    text: "O processador dá conta de jogos pesados tranquilamente. O aquecimento é mínimo. Pelo preço, acho que é o melhor custo-benefício da categoria atualmente.",
    timestamp: "1 semana atrás",
  },
  {
    id: 5,
    author: "Lucas Martins",
    text: "A construção do aparelho passa uma sensação de produto premium. A entrega foi super rápida e veio tudo certo.",
    timestamp: "2 semanas atrás",
  },
];

// Ainda nao recebe props pois os dados sao estaticos por enquanto
export function ListComments() {
  const displayComments = fakeData;

  return (
    <div className="w-full max-w-5xl mx-auto mt-12">
      <h3 className="text-xl font-semibold mb-6">Comentários e Análises</h3>
      <div className="space-y-6">
        {displayComments.map((comment, index) => (
          <div key={comment.id}>
            <Card className="border-none shadow-none bg-transparent">
              <CardHeader className="p-0 mb-1">
                <div className="flex items-center">
                  <span className="font-semibold text-sm">
                    {comment.author}
                  </span>
                  <span className="text-xs text-muted-foreground ml-2">
                    • {comment.timestamp}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-sm text-foreground">{comment.text}</p>
              </CardContent>
            </Card>
            {index < displayComments.length - 1 && (
              <Separator className="mt-6" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
