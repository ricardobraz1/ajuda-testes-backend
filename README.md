# QualCel AI - Projeto WebAcademy

**Universidade Federal do Amazonas | Curso de Desenvolvimento Web FullStack**

Um sistema inteligente de recomendação de smartphones baseado em análise de sentimentos e perfil de uso.

---

## Equipe de Desenvolvimento

| Nome                             | Função                |
| :------------------------------- | :-------------------- |
| **Cleicy Priscilla Aragão dos Santos** | FullStack Developer   |
| **Josival Salvador Monteiro Júnior** | FullStack Developer   |
| **Messyas Gois França** | FullStack Developer   |
| **Ricardo Mendonça Braz** | FrontEnd Developer    |
| **Vanderson Cardoso Rodrigues** | DevOps / Tester       |

---

## Índice

* [Sobre o Projeto](#-sobre-o-projeto)
* [Setup e Execução do Ambiente Local](#-setup-e-execução-do-ambiente-local)
* [Escopo e Funcionalidades](#-escopo-e-funcionalidades)

---

## Sobre o Projeto

**QualCel AI** é uma plataforma que utiliza inteligência artificial para ajudar consumidores a escolherem o celular ideal. O sistema coleta e analisa avaliações reais de usuários de grandes e-commerces (Amazon, Magazine Luiza, etc.) para extrair sentimentos e identificar os pontos fortes e fracos de cada modelo da Motorola.

Através de um quiz interativo, o usuário informa suas prioridades (bateria, câmera, custo-benefício, desempenho) e recebe recomendações personalizadas, simplificando o complexo processo de decisão de compra de um smartphone.


## Setup e Execução do Ambiente Local

### Pré-requisitos
* **[Docker](https://www.docker.com/get-started)**
* **[Docker Compose](https://docs.docker.com/compose/install/)**

### Passo a Passo

1.  **Clone o repositório:**
    ```bash
    git clone https://github.com/webacademyufam/hands-on-t5-01-qualcelai.git
    cd seu-repositorio
    ```

2.  **Suba os containers:**
    * Para a **primeira execução** ou se houver **alteração de pacotes** (no `package.json`), utilize o comando `up` com a flag `--build`:
        ```bash
        docker compose up --build
        ```
    * Para as execuções seguintes, o comando `up` já é suficiente:
        ```bash
        docker compose up
        ```

3.  **Acesse as aplicações:**
    * **Front-End:** http://localhost:3000
    * **Back-End:** http://localhost:3001

**Hot Reloading:** O ambiente está configurado com volumes para refletir automaticamente as alterações feitas no código-fonte do front-end e do back-end nos containers em execução. Você **não precisa** derrubar e subir os containers a cada modificação

### Parando a Execução

* Para **parar os containers** em execução no terminal, pressione `Ctrl + C`.
* Para **parar e remover os containers, redes e volumes** criados, utilize o comando `down`:
    ```bash
    docker compose down
    ```

## Escopo e Funcionalidades

### Escopo Inicial (MVP)
* **Quiz Interativo:** O usuário responde a um questionário simples para obter sugestões de aparelhos.
* **Visualização de Especificações:** Página dedicada para exibir os detalhes técnicos de cada smartphone.

### Escopo Completo
* Coleta de avaliações de múltiplas fontes.
* Análise de sentimento e extração de temas.
* Ferramenta de comparação lado a lado de modelos.
* Dashboard com rankings e tendências de mercado.
