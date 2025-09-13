"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import { createDispositivo } from "./services/dispositivos";
import ChatContainer from "@/components/chat/ChatContainer";

const formSchema = z.object({
  tx_fabricante: z.string().min(2, {
    message: "O fabricante deve ter pelo menos 2 caracteres.",
  }),
  tx_modelo: z.string().min(1, {
    message: "O modelo é obrigatório.",
  }),
});

export default function Home() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tx_fabricante: "",
      tx_modelo: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const novoDispositivo = await createDispositivo(values);

      console.log("Dispositivo criado com sucesso:", novoDispositivo);
      alert(
        `Dispositivo cadastrado com sucesso: ${novoDispositivo.tx_fabricante} ${novoDispositivo.tx_modelo}`
      );

      form.reset();
    } catch (error) {
      console.error("Erro ao cadastrar dispositivo:", error);
      alert(
        "Falha ao cadastrar o dispositivo. Verifique o console para mais detalhes."
      );
    }
  }

  return (
    <main className="min-h-screen w-full p-6 bg-gray-50 flex items-center justify-center">
      <div className="grid w-full max-w-6xl gap-6 md:grid-cols-2">
        {/* Card do Chat */}
        <ChatContainer />
      </div>
    </main>
  );
}
