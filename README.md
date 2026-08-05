# 🚀 Plango Backend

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

* NestJS 11
* TypeScript 5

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

---

# 🔐 Variáveis de ambiente

Crie um arquivo:

```text
.env
```

Exemplo:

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
