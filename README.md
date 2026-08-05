<p align="center">
  <a href="https://plango-app.up.railway.app/" target="blank">
  <img src="https://github.com/elenbrodt/plango/blob/master/src/assets/logo.png" width="200" alt="Plango Logo" /></a>
</p> 

## Backend

> **Plataforma de Planejamento Financeiro para Wishlists e Compras Inteligentes**

O **Plango** é uma aplicação web desenvolvida para auxiliar usuários a planejarem a realização de seus desejos de compra (*Wishlist*) com responsabilidade financeira. A partir da análise de renda, gastos fixos e faturas futuras, a plataforma projeta o fluxo de caixa mensal e sugere o melhor momento e método de pagamento (à vista com desconto ou parcelado sem juros).

---

## 🚀 Funcionalidades Principais

- **Autenticação de Usuários:** Cadastro, login e gestão de sessão integrada ao Supabase.
- **Formulário de Cenário Financeiro:**
  - Entrada de renda mensal e custos fixos.
  - Projeção de faturas recorrentes de cartão de crédito.
  - Cadastro interativo de itens da *Wishlist* (descrição, valor, parcelamento ou desconto à vista).
- **Dashboard Interativo & Diagnóstico:**
  - Exibição da sobra mensal inicial, valor total da Lista de Desejos e tempo estimado para conclusão da lista.
  - Exibição da distribuição de saldo e itens da Lista.
  - Gráficos visuais (Recharts) demonstrando o fluxo de caixa acumulado mês a mês.
- **Cronograma de Compras (Timeline):**
  - Recomendações detalhadas com justificativas financeiras (ex: *"Comprar no Mês 1 à vista com 10% de desconto"* ou *"Parcelar em 3x de R$ 100,00"*).
  - Detalhamento de cada mês do cronograma sugerido.
  - Alerta para itens não planejáveis dentro do orçamento limite.

---

Backend da plataforma **Plango**, desenvolvido com **NestJS** e **TypeScript**, responsável pelo processamento das regras de negócio, gerenciamento de dados e comunicação com o Supabase.
O Plango Backend fornece toda a infraestrutura necessária para a aplicação, incluindo:

* Gerenciamento de planejamentos
* Validação de dados utilizando Zod
* Integração com Supabase
* Documentação automática da API com Swagger
* Arquitetura modular utilizando NestJS
* Testes unitários
---

# 🏗️ Arquitetura

O projeto segue a arquitetura recomendada pelo NestJS:

* Controllers responsáveis pelas rotas
* Services contendo regras de negócio
* DTOs para entrada de dados
* Validação utilizando Zod
* Configuração centralizada
* Módulos independentes

Essa organização facilita:

* manutenção;
* escalabilidade;
* reutilização de código;
* testes.

---

## 🛠️ Tecnologias

### Framework

* NestJS v11
* TypeScript v5

### Validação

* Zod
* nestjs-zod

### Banco de Dados / Backend as a Service

* Supabase

### Documentação

* Swagger (OpenAPI)

### Testes

* Jest
* Supertest

### Qualidade de Código

* ESLint
* Prettier

---

# 📁 Estrutura do projeto

```text
src/
├── auth/
├── decorators/
├── plango/
├── app.controller.ts
├── app.module.ts
├── app.service.ts
└── main.ts

```

> A estrutura pode evoluir conforme novos módulos forem adicionados.

---

# ⚙️ Pré-requisitos

Antes de iniciar o projeto, certifique-se de possuir instalado:

* Node.js 22+
* npm (ou yarn)
* Git

---

# 🚀 Instalação

Clone o projeto

```bash
git clone <url-do-repositorio>
```

Entre na pasta

```bash
cd plango-backend
```

Instale as dependências

```bash
npm install
```

Configure as Variáveis de Ambiente. Crie um arquivo .env na raiz do projeto seguindo o exemplo:

```env
PORT=3000

SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_ANON_KEY=xxxxxxxxxxxxxxxx
SUPABASE_SERVICE_ROLE_KEY=xxxxxxxxxxxxxxxx
```

> Ajuste as variáveis conforme o ambiente de desenvolvimento.

---

# ▶️ Executando o projeto

Modo desenvolvimento

```bash
npm run start:dev
```

Build da aplicação

```bash
npm run build
```

Executar versão compilada

```bash
npm run start
```

ou

```bash
npm run start:prod
```

---

# 📚 Documentação da API

Após iniciar a aplicação, acesse:

```text
http://localhost:3000/api
```

A documentação é gerada automaticamente através do Swagger.

---

# 🧪 Testes

Executar todos os testes

```bash
npm test
```

Cobertura

```bash
npm run test:cov
```


# 📦 Scripts disponíveis

| Script                | Descrição                                   |
| --------------------- | ------------------------------------------- |
| `npm run start:dev`   | Executa a aplicação em modo desenvolvimento |
| `npm run start:debug` | Executa em modo debug                       |
| `npm run build`       | Compila o projeto                           |
| `npm run start`       | Executa a versão compilada                  |
| `npm run start:prod`  | Executa a aplicação em produção             |
| `npm run lint`        | Executa o ESLint                            |
| `npm run format`      | Formata o código utilizando Prettier        |
| `npm test`            | Executa os testes                           |
| `npm run test:watch`  | Executa os testes em modo watch             |
| `npm run test:cov`    | Gera relatório de cobertura                 |
| `npm run test:e2e`    | Executa testes End-to-End                   |


# 📄 Licença

Projeto de uso privado.

Todos os direitos reservados.

Este projeto foi desenvolvido por Élen como Trabalho de Conclusão de Curso (TCC) para a Pós-Graduação em Desenvolvimento Web Full Stack.
