# Férias UI

Interface web para gestão de férias, desenvolvida com React + TypeScript + Vite.

## Pré-requisitos

- Node.js 20+
- npm
- API backend em execução ([ferias-api](../java/ferias-api))

## Executar localmente

1. Inicie a API backend:

```bash
cd ../java/ferias-api
./mvnw spring-boot:run
```

2. Instale dependências e inicie o frontend:

```bash
npm install
npm run dev
```

A aplicação estará em `http://localhost:5173`.

## Configuração

Ficheiro `.env.development`:

```
VITE_API_URL=http://localhost:8080
```

Altere se a API correr noutra porta ou host.

## Utilizadores de demonstração

Password para todos: `senha123`

| Email | Role | Funcionalidades |
|-------|------|-----------------|
| admin@ferias.com | Admin | CRUD colaboradores, todos os pedidos, calendário |
| manager@ferias.com | Manager | Lista subordinados, aprovar/rejeitar pedidos, calendário |
| colab1@ferias.com | Colaborador | Criar/editar/cancelar os seus pedidos, calendário |

## Funcionalidades

- Login com JWT
- Gestão de colaboradores (admin) / listagem (manager)
- Pedidos de férias com filtros e paginação
- Aprovação/rejeição (admin/manager)
- Cancelamento (colaborador/admin)
- Calendário mensal com cores por status

## Fluxo de teste manual

### Como Admin

1. Login com `admin@ferias.com` / `senha123`
2. Ir a **Colaboradores** → criar novo colaborador
3. Ir a **Pedidos** → ver todos os pedidos, aprovar/rejeitar
4. Ir a **Calendário** → visualizar períodos

### Como Manager

1. Login com `manager@ferias.com` / `senha123`
2. Ver subordinados em **Colaboradores**
3. Aprovar/rejeitar pedidos pendentes em **Pedidos**

### Como Colaborador

1. Login com `colab1@ferias.com` / `senha123`
2. Criar pedido em **Pedidos**
3. Tentar criar pedido com datas sobrepostas a outro colaborador → erro 409
4. Cancelar pedido pendente

## Build de produção

```bash
npm run build
npm run preview
```

## Estrutura do projeto

```
src/
├── api/           # Cliente HTTP e endpoints
├── auth/          # Contexto de autenticação e rotas protegidas
├── components/    # Layout, paginação, calendário, alertas
├── pages/         # Login, colaboradores, pedidos, calendário
├── types/         # Tipos TypeScript
└── utils/         # Formatação de datas e labels
```
