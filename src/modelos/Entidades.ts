// Arquivo de re-exportação (barrel) para manter compatibilidade com importações existentes.
// Cada classe, interface e enum está organizada em seu próprio arquivo em src/interfaces/, src/enums/, src/validacao/ e src/modelos/.
export type { EntidadeIdentificavel } from "../interfaces/EntidadeIdentificavel.js";
export type { ObservadorSistema } from "../interfaces/ObservadorSistema.js";
export { ModuloSistema } from "../enums/ModuloSistema.js";
export { StatusCaixa } from "../enums/StatusCaixa.js";
export { TipoMovimentacao } from "../enums/TipoMovimentacao.js";
export { Documento } from "../validacao/Documento.js";
export { Cargo } from "./equipe/Cargo.js";
export { Funcionario } from "./equipe/Funcionario.js";
export { Categoria } from "./estoque/Categoria.js";
export { Fornecedor } from "./estoque/Fornecedor.js";
export { Caixa } from "./caixa/Caixa.js";
export { Cliente } from "./caixa/Cliente.js";
export { FormaPagamento } from "./caixa/FormaPagamento.js";
