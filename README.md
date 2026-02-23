# 🏗️ Sistema de Gestão de Fornecedores - Desafio Técnico

Este é um sistema premium de gerenciamento de fornecedores, desenvolvido com **Next.js 14**, **Tailwind CSS** e **Supabase**. O projeto foca em excelência visual, facilidade de uso e funcionalidades inteligentes, incluindo um **Assistente de IA com RAG**.

## 🚀 Funcionalidades Principais

- **Dashboard de Fornecedores**: Interface moderna com cards interativos e busca em tempo real.
- **CRUD Completo**: Gerenciamento de dados empresariais, contatos e localização.
- **Relacionamentos Inteligentes**: Vínculo de múltiplos Produtos e Serviços (Many-to-Many).
- **Representantes**: Suporte a múltiplos representantes por fornecedor com edição dinâmica.
- **Gestão de Documentos**: Upload de PDFs e Imagens integrado ao Supabase Storage.
- **Busca Avançada**: Endpoint de busca que cruza dados de fornecedores, produtos e serviços.
- **Assistente IA (RAG)**: IA que recomenda fornecedores com base em contexto real extraído do banco de dados (OpenAI gpt-4o-mini).
- **Integração ViaCEP**: Auto-preenchimento de endereço através do CEP.

## 🛠️ Tecnologias Utilizadas

- **Frontend**: Next.js (App Router), React, TypeScript.
- **Estilização**: Tailwind CSS (Design Premium/Moderno).
- **Backend / DB**: Supabase (PostgreSQL, RLS).
- **IA**: OpenAI (gpt-4o-mini).
- **Storage**: Supabase Storage para anexos.

## 📐 Arquitetura do Projeto

O projeto segue padrões de mercado para escalabilidade:

```text
src/
├── app/             # Rotas do Next.js (Páginas e APIs)
├── components/      # Componentes UI (Cards, Modals, Managers)
├── lib/             # Clientes e configurações (OpenAI, Supabase Admin)
├── services/        # Lógica de negócio (RAG, Supabase context)
├── types/           # Interfaces TypeScript centralizadas
└── utils/           # Helpers e Clientes (Supabase Client/Server)
```

## ⚙️ Configuração do Ambiente

1. **Clone o repositório** e instale as dependências:
   ```bash
   npm install
   ```

2. **Variáveis de Ambiente**: `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=... # Necessário para o RAG no backend
   OPENAI_API_KEY=... # Chave para o Assistente Inteligente
   ```

3. **Configuração Supabase**:
   - Execute o script `supabase_schema.sql` (disponível no projeto) no seu SQL Editor do Supabase.
   - Aplique as políticas de segurança presentes em `supabase_policies.sql`.
   - Crie um bucket chamado `documentos` no Storage (configurado como público ou com políticas RLS).

4. **Rodar o projeto**:
   ```bash
   npm run dev
   ```

## 🤖 Como funciona o RAG (AI Assistant)

O assistente no projeto não apenas conversa, ele **consulta o seu banco de dados**.
1. O usuário envia uma mensagem (ex: "Procuro cimento em SP").
2. O sistema extrai palavras-chave e consulta a tabela de fornecedores, produtos e serviços.
3. Os resultados relevantes são montados como um **contexto estruturado**.
4. Este contexto é enviado ao modelo da IA (Gemini), que gera uma recomendação personalizada destacando inclusive os parceiros **VIP (Preferenciais)**.

## 💡 Decisões Técnicas

- **Tailwind Grid**: Utilizado para criar um layout responsivo que se adapta perfeitamente de 1 a 3 colunas.
- **Server Components**: APIs e ações críticas rodam no servidor para maior segurança e performance.
- **Type Safety**: Centralização de tipos em `src/types/` evita redundância e erros de compilação.
- **UX**: Uso de animações sutis (`animate-in`, `hover:scale`) para uma sensação de sistema premium.

---
*Desenvolvido como parte de um Desafio Técnico de Gerenciamento de Fornecedores.*
