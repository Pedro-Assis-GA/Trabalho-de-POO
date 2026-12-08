import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(raiz, "dist");

const arquivosOrdem = [
    path.join(distDir, "validacao", "Documento.js"),
    path.join(distDir, "enums", "ModuloSistema.js"),
    path.join(distDir, "enums", "StatusCaixa.js"),
    path.join(distDir, "enums", "TipoMovimentacao.js"),
    path.join(distDir, "modelos", "equipe", "Cargo.js"),
    path.join(distDir, "modelos", "equipe", "Funcionario.js"),
    path.join(distDir, "modelos", "estoque", "Categoria.js"),
    path.join(distDir, "modelos", "estoque", "Fornecedor.js"),
    path.join(distDir, "modelos", "estoque", "CorrecaoValidade.js"),
    path.join(distDir, "modelos", "estoque", "Produto.js"),
    path.join(distDir, "modelos", "estoque", "MovimentacaoEstoque.js"),
    path.join(distDir, "modelos", "compras", "ItemCompra.js"),
    path.join(distDir, "modelos", "compras", "Compra.js"),
    path.join(distDir, "modelos", "caixa", "Caixa.js"),
    path.join(distDir, "modelos", "caixa", "Cliente.js"),
    path.join(distDir, "modelos", "caixa", "FormaPagamento.js"),
    path.join(distDir, "modelos", "caixa", "ItemVenda.js"),
    path.join(distDir, "modelos", "caixa", "PagamentoVenda.js"),
    path.join(distDir, "modelos", "caixa", "SessaoCaixa.js"),
    path.join(distDir, "modelos", "caixa", "Venda.js"),
    path.join(distDir, "servicos", "GerenciadorSistema.js"),
    path.join(distDir, "ui", "ControladorInterface.js"),
    path.join(distDir, "main.js")
];

let conteudoFinal = "// Bundle gerado automaticamente a partir do código TypeScript (POO)\n(() => {\n";

for (const arquivo of arquivosOrdem) {
    let codigo = fs.readFileSync(arquivo, "utf-8");
    // Remove linhas de import ES Module e palavras-chave export para rodar direto no navegador
    codigo = codigo.replace(/^import\s+[\s\S]*?from\s+["'].*?["'];?\s*$/gm, "");
    codigo = codigo.replace(/^export\s+/gm, "");
    conteudoFinal += `\n// --- ${path.relative(distDir, arquivo)} ---\n` + codigo + "\n";
}

conteudoFinal += "\n})();\n";

fs.writeFileSync(path.join(distDir, "app.bundle.js"), conteudoFinal, "utf-8");
console.log("Bundle dist/app.bundle.js gerado com sucesso!");
