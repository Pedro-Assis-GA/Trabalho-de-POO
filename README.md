# Sistema de Gerenciamento de Caixa, Estoque e Funcionários (POO em TypeScript)

Sistema web de gestão para pequenos e médios comércios varejistas, desenvolvido com foco em **Programação Orientada a Objetos (POO) em TypeScript**, interface gráfica em **Azul Bebê & Branco**, **Login por Cargo** e **Painéis Exclusivos por Perfil** (Gerente, Operador de Caixa, Estoquista e Colaborador Personalizado).

---

## 1. Mapa do Código POO (Onde encontrar cada classe e conceito de aula)

Todo o código TypeScript está organizado em `src/`, seguindo o padrão de **1 classe / 1 interface / 1 enum por arquivo**:

| Conceito de POO / Aula | Onde encontrar no código | Descrição |
| :--- | :--- | :--- |
| **Interfaces & Polimorfismo** | [`src/interfaces/EntidadeIdentificavel.ts`](src/interfaces/EntidadeIdentificavel.ts) | Interface genérica `EntidadeIdentificavel<T>` (`number` para IDs e `string` para `Codigo_Barras`). |
| **Padrão de Projeto Observer** | [`src/interfaces/ObservadorSistema.ts`](src/interfaces/ObservadorSistema.ts) + [`ControladorInterface.ts`](src/ui/ControladorInterface.ts) | Desacoplamento entre a camada de regras de negócio (`GerenciadorSistema`) e a atualização da tela. |
| **Enums (Tipos Fixos)** | [`src/enums/ModuloSistema.ts`](src/enums/ModuloSistema.ts), [`StatusCaixa.ts`](src/enums/StatusCaixa.ts), [`TipoMovimentacao.ts`](src/enums/TipoMovimentacao.ts) | Módulos de acesso (`CAIXA`, `ESTOQUE`, `COMPRAS`, `EQUIPE`), status de caixa e tipos de movimentação. |
| **Validação de Domínio (Static)** | [`src/validacao/Documento.ts`](src/validacao/Documento.ts) | Validação real de dígitos verificadores de CPF, CNPJ e datas ISO reais. |
| **Encapsulamento & Autenticação** | [`src/modelos/equipe/Cargo.ts`](src/modelos/equipe/Cargo.ts) e [`Funcionario.ts`](src/modelos/equipe/Funcionario.ts) | Atributos `private`, `autenticar(senha)`, permissões herdadas do cargo e autorizações individuais. |
| **Associação (1:N e N:N)** | [`src/modelos/estoque/Produto.ts`](src/modelos/estoque/Produto.ts), [`Categoria.ts`](src/modelos/estoque/Categoria.ts), [`Fornecedor.ts`](src/modelos/estoque/Fornecedor.ts) | `Produto` associado a `Categoria` e a múltiplos `Fornecedor`es, com controle de validade e estoque mínimo. |
| **Imutabilidade / Auditoria** | [`src/modelos/estoque/CorrecaoValidade.ts`](src/modelos/estoque/CorrecaoValidade.ts) e [`MovimentacaoEstoque.ts`](src/modelos/estoque/MovimentacaoEstoque.ts) | Registros auditáveis e imutáveis (`Object.freeze`) com rastreabilidade do funcionário responsável. |
| **Composição (Compras)** | [`src/modelos/compras/Compra.ts`](src/modelos/compras/Compra.ts) e [`ItemCompra.ts`](src/modelos/compras/ItemCompra.ts) | `Compra` compõe seus `ItemCompra` e recalcula automaticamente o `valorTotal`. |
| **Composição (Vendas e Caixa)** | [`src/modelos/caixa/Venda.ts`](src/modelos/caixa/Venda.ts), [`ItemVenda.ts`](src/modelos/caixa/ItemVenda.ts), [`PagamentoVenda.ts`](src/modelos/caixa/PagamentoVenda.ts), [`SessaoCaixa.ts`](src/modelos/caixa/SessaoCaixa.ts) | `Venda` compõe itens e múltiplas formas de pagamento (`Paga_Com`), valida troco apenas em dinheiro e integra com `SessaoCaixa` e `Caixa`. |
| **Serviço Central / Fachada** | [`src/servicos/GerenciadorSistema.ts`](src/servicos/GerenciadorSistema.ts) | Regras transacionais, autenticação por credencial, controle de acesso por módulo e persistência local. |
| **Controlador de Interface (TS)** | [`src/ui/ControladorInterface.ts`](src/ui/ControladorInterface.ts) | Controla a tela de Login, os painéis exclusivos por cargo e a matriz visual de permissões. |

---

## 2. Estrutura Limpa de Pastas

```text
Trabalho-de-POO/
├── src/                        ← Código-fonte TypeScript (POO)
│   ├── interfaces/             ← Interfaces (EntidadeIdentificavel, ObservadorSistema)
│   ├── enums/                  ← Enumerações (ModuloSistema, StatusCaixa, TipoMovimentacao)
│   ├── validacao/              ← Validador de CPF, CNPJ e Data ISO (Documento)
│   ├── modelos/                ← Classes de domínio (1 classe por arquivo)
│   │   ├── equipe/             ← Cargo, Funcionario
│   │   ├── estoque/            ← Categoria, Fornecedor, Produto, MovimentacaoEstoque, CorrecaoValidade
│   │   ├── compras/            ← ItemCompra, Compra
│   │   └── caixa/              ← Caixa, SessaoCaixa, Cliente, FormaPagamento, ItemVenda, PagamentoVenda, Venda
│   ├── servicos/               ← GerenciadorSistema (Fachada / Regras de Negócio)
│   ├── ui/                     ← ControladorInterface (Controlador da UI em TS)
│   ├── testes/                 ← Geradores de documentos sintéticos para testes
│   ├── main.ts                 ← Ponto de entrada do navegador
│   └── teste_fluxo.ts          ← Script de teste de fluxo POO
├── scripts/                    ← Scripts auxiliares (build do bundle e servidor local)
│   ├── gerar_bundle.mjs
│   ├── preview.mjs
│   └── Iniciar-Preview.cmd
├── tests/                      ← Suíte de testes automatizados (98 validações)
├── dist/                       ← JavaScript compilado automaticamente via npm run build
├── index.html                  ← Interface Gráfica (Login + Painéis por Cargo)
├── estilos.css                 ← Estilização Azul Bebê & Branco
├── package.json
├── tsconfig.json
└── README.md
```

---

## 3. Como Executar e Testar

Pré-requisito: **Node.js** instalado (validado em Node.js 24+).

```powershell
# 1. Instalar dependência do TypeScript (apenas na primeira vez)
npm ci

# 2. Compilar TypeScript, gerar bundle e rodar todos os 98 testes automatizados
npm test

# 3. Abrir o servidor local de preview
npm run preview
```

Acesse **<http://127.0.0.1:4173>** no navegador (ou execute `scripts/Iniciar-Preview.cmd`).

### Contas de Demonstração na Tela de Login
| Perfil | Identificador | Senha | Acesso |
| :--- | :--- | :--- | :--- |
| **Gerente Demo** | `DEMO-FUNC-01` | `1234` | Acesso total (Caixa, Estoque, Compras, Equipe + Autorizações) |
| **Operadora Demo** | `DEMO-FUNC-02` | `1234` | Exclusivo Frente de Caixa (PDV) |
| **Estoquista Demo** | `DEMO-FUNC-03` | `1234` | Estoque & Produtos + Compras & Fornecedores |

---

## 4. Alinhamento com as ODS
- **ODS 8 (Trabalho Decente e Crescimento Econômico):** Formalização de cargos, salários, permissões claras e rastreabilidade por colaborador.
- **ODS 9 (Indústria, Inovação e Infraestrutura):** Tecnologia de gestão integrada acessível a pequenos negócios locais.
- **ODS 11 (Cidades e Comunidades Sustentáveis):** Controle de validade e estoque mínimo para reduzir perdas e desperdício de perecíveis.

---

## 5. Próximos Passos para Produção (Backlog Futuro)
- Banco de dados físico em SQL (DDL das 18 tabelas, chaves estrangeiras e transações ACID via Repository/DAO).
- API REST em Node.js com hash de senha (`bcrypt`) e validação de sessão no servidor.
- Edição/reativação de cadastros, cancelamento/estorno de vendas e relatórios por período com exportação.
