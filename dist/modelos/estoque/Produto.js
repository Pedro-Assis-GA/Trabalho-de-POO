import { Documento } from "../../validacao/Documento.js";
import { CorrecaoValidade } from "./CorrecaoValidade.js";
export class Produto {
    constructor(codigoBarras, descricaoProduto, precoVenda, custoProduto, unidadeMedida, qtdEstoque, estoqueMinimo, categoria, dataValidade, fornecedores = [], ativo = true) {
        this.fornecedores = [];
        if (!codigoBarras || codigoBarras.trim() === "") {
            throw new Error("O código de barras do produto é obrigatório.");
        }
        if (!descricaoProduto || descricaoProduto.trim() === "") {
            throw new Error("A descrição do produto é obrigatória.");
        }
        if ((!Number.isFinite(precoVenda) || precoVenda < 0) || (!Number.isFinite(custoProduto) || custoProduto < 0)) {
            throw new Error("Preço de venda e custo não podem ser negativos.");
        }
        if ((!Number.isFinite(qtdEstoque) || qtdEstoque < 0) || (!Number.isFinite(estoqueMinimo) || estoqueMinimo < 0)) {
            throw new Error("Quantidade de estoque e estoque mínimo não podem ser negativos.");
        }
        this.codigoBarras = codigoBarras.trim();
        this.descricaoProduto = descricaoProduto.trim();
        this.precoVenda = precoVenda;
        this.custoProduto = custoProduto;
        this.unidadeMedida = unidadeMedida.trim() || "UN";
        this.qtdEstoque = qtdEstoque;
        this.estoqueMinimo = estoqueMinimo;
        this.categoria = categoria;
        if (typeof ativo !== "boolean" || (!ativo && qtdEstoque > 0)) {
            throw new Error("Situação do produto inválida: removido deve ter estoque zero.");
        }
        this.ativo = ativo;
        this.dataValidade = dataValidade && dataValidade.trim() !== "" ? Documento.validarDataISO(dataValidade.trim()) : undefined;
        fornecedores.forEach((f) => this.vincularFornecedor(f));
    }
    getId() {
        return this.codigoBarras;
    }
    getCodigoBarras() {
        return this.codigoBarras;
    }
    getDescricaoProduto() {
        return this.descricaoProduto;
    }
    setDescricaoProduto(descricao) {
        if (!descricao || descricao.trim() === "") {
            throw new Error("A descrição do produto não pode ser vazia.");
        }
        this.descricaoProduto = descricao.trim();
    }
    getPrecoVenda() {
        return this.precoVenda;
    }
    setPrecoVenda(novoPreco) {
        if (!Number.isFinite(novoPreco) || novoPreco < 0) {
            throw new Error("O preço de venda não pode ser negativo.");
        }
        this.precoVenda = novoPreco;
    }
    getCustoProduto() {
        return this.custoProduto;
    }
    setCustoProduto(novoCusto) {
        if (!Number.isFinite(novoCusto) || novoCusto < 0) {
            throw new Error("O custo do produto não pode ser negativo.");
        }
        this.custoProduto = novoCusto;
    }
    getUnidadeMedida() {
        return this.unidadeMedida;
    }
    getQtdEstoque() {
        return this.qtdEstoque;
    }
    getEstoqueMinimo() {
        return this.estoqueMinimo;
    }
    setEstoqueMinimo(minimo) {
        if (!Number.isFinite(minimo) || minimo < 0) {
            throw new Error("O estoque mínimo não pode ser negativo.");
        }
        this.estoqueMinimo = minimo;
    }
    getDataValidade() {
        return this.dataValidade;
    }
    estaAtivo() { return this.ativo; }
    inativar() {
        if (!this.ativo)
            throw new Error("Produto já removido.");
        if (this.qtdEstoque > 0)
            throw new Error("Dê baixa no estoque antes de remover o produto.");
        this.ativo = false;
    }
    exigirAtivo() { if (!this.ativo)
        throw new Error("Produto removido não permite novas operações."); }
    corrigirDataValidade(novaData, motivo) {
        this.exigirAtivo();
        const data = Documento.validarDataISO(novaData);
        CorrecaoValidade.validarMotivo(motivo);
        if (data === this.dataValidade)
            throw new Error("A nova validade deve ser diferente da atual.");
        this.dataValidade = data;
    }
    getCategoria() {
        return this.categoria;
    }
    getFornecedores() {
        return [...this.fornecedores];
    }
    vincularFornecedor(fornecedor) {
        const jaExiste = this.fornecedores.some((f) => f.getIdFornecedor() === fornecedor.getIdFornecedor());
        if (!jaExiste) {
            this.fornecedores.push(fornecedor);
        }
    }
    abaixoDoEstoqueMinimo() {
        return this.qtdEstoque <= this.estoqueMinimo;
    }
    estaVencido(dataReferencia = new Date()) {
        if (!this.dataValidade) {
            return false;
        }
        const validade = new Date(this.dataValidade + "T23:59:59");
        return validade.getTime() < dataReferencia.getTime();
    }
    adicionarEstoque(quantidade) {
        this.exigirAtivo();
        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            throw new Error("A quantidade de entrada no estoque deve ser maior que zero.");
        }
        this.qtdEstoque = Number((this.qtdEstoque + quantidade).toFixed(3));
    }
    removerEstoque(quantidade) {
        this.exigirAtivo();
        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            throw new Error("A quantidade de saída do estoque deve ser maior que zero.");
        }
        if (quantidade > this.qtdEstoque) {
            throw new Error(`Estoque insuficiente para o produto "${this.descricaoProduto}". Disponível: ${this.qtdEstoque} ${this.unidadeMedida}.`);
        }
        this.qtdEstoque = Number((this.qtdEstoque - quantidade).toFixed(3));
    }
    definirEstoquePorAjuste(novaQuantidade) {
        this.exigirAtivo();
        if (!Number.isFinite(novaQuantidade) || novaQuantidade < 0) {
            throw new Error("A quantidade em estoque após ajuste não pode ser negativa.");
        }
        this.qtdEstoque = Number(novaQuantidade.toFixed(3));
    }
}
