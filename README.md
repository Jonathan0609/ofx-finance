# OFX Finance

API destinada à leitura de arquivos **OFX** (Open Financial Exchange) e conversão dos dados de extratos bancários para **JSON**, de forma estruturada e validada.

## ✨ Sobre o projeto

O OFX é o formato padrão utilizado por bancos e instituições financeiras para exportação de extratos e transações. Esta API recebe um arquivo `.ofx`, realiza o parsing do conteúdo e retorna os dados (conta, transações, saldo, etc.) em um JSON pronto para consumo por outras aplicações.

## 🚀 Tecnologias

- **[Fastify](https://fastify.dev/)** — framework HTTP
- **[TypeScript](https://www.typescriptlang.org/)** — tipagem estática
- **[Zod](https://zod.dev/)** — validação e tipagem de schemas (via `@fastify/type-provider-zod`)
- **[Biome](https://biomejs.dev/)** — lint e formatação
- **[ofx-js](https://www.npmjs.com/package/ofx-js)** — parser de arquivos OFX
- **[@fastify/multipart](https://github.com/fastify/fastify-multipart)** — upload de arquivos
- **[@fastify/swagger](https://github.com/fastify/fastify-swagger)** + **[Scalar API Reference](https://github.com/scalar/scalar)** — documentação interativa da API

## 📋 Pré-requisitos

- Node.js (versão compatível com `--experimental-strip-types`, recomendado 22+)
- Yarn ou npm

## 🔧 Instalação

```bash
# clonar o repositório
git clone https://github.com/Jonathan0609/ofx-finance.git
cd ofx-finance

# instalar dependências
yarn install
# ou
npm install
```

## ⚙️ Configuração

Crie um arquivo `.env` a partir do `.env.example`:

```bash
cp .env.example .env
```

| Variável        | Descrição                               | Padrão        |
| --------------- | ---------------------------------------- | ------------- |
| `PORT`          | Porta em que a API será executada        | `3000`        |
| `NODE_ENV`      | Ambiente de execução                     | `development` |
| `MAX_FILE_SIZE` | Tamanho máximo (em bytes) do arquivo OFX | `10485760`    |

## ▶️ Executando o projeto

```bash
# ambiente de desenvolvimento (hot reload)
yarn dev

# build de produção
yarn build

# executar build de produção
yarn start
```

## 🧹 Lint

```bash
# checar problemas de lint/formatação
yarn lint

# corrigir automaticamente
yarn lint:fix
```

## 📖 Documentação da API

Com o servidor em execução, a documentação interativa (gerada via Swagger + Scalar) fica disponível em:

```
http://localhost:3000/docs
```

> Ajuste a rota acima caso a documentação esteja configurada em outro caminho no projeto.

## 📤 Como usar

Envie um arquivo `.ofx` via `multipart/form-data` para o endpoint de upload da API. O retorno será um JSON contendo os dados extraídos do extrato (conta, período, transações, saldo, etc.).

Exemplo (ajuste a rota conforme a implementação atual):

```bash
curl -X POST http://localhost:3000/ofx \
  -F "file=@/caminho/para/extrato.ofx"
```

## 📁 Estrutura do projeto

```
ofx-finance/
├── src/            # código-fonte da aplicação
├── .env.example    # exemplo de variáveis de ambiente
├── biome.json      # configuração do Biome
├── package.json
└── tsconfig.json
```

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/minha-feature`)
3. Faça o commit das suas alterações (`git commit -m 'feat: minha feature'`)
4. Faça o push para a branch (`git push origin feature/minha-feature`)
5. Abra um Pull Request

## 📄 Licença

Defina aqui a licença do projeto (ex: MIT).
