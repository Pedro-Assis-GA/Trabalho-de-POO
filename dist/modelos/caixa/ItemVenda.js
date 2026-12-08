export class ItemVenda {
    constructor(idVenda, produto, qtdVenda, precoUnitario) {
        if (!Number.isFinite(qtdVenda) || qtdVenda <= 0) {
            throw new Error("A quantidade vendida deve ser maior que zero.");
        }
        const preco = precoUnitario !== undefined ? precoUnitario : produto.getPrecoVenda();
        if (!Number.isFinite(preco) || preco < 0) {
            throw new Error("O preço unitário não pode ser negativo.");
        }
        this.idVenda = idVenda;
        this.produto = produto;
        this.qtdVenda = qtdVenda;
        this.precoUnitario = preco;
    }
    getIdVenda() {
        return this.idVenda;
    }
    getProduto() {
        return this.produto;
    }
    getCodigoBarras() {
        return this.produto.getCodigoBarras();
    }
    getQtdVenda() {
        return this.qtdVenda;
    }
    setQtdVenda(novaQtd) {
        if (!Number.isFinite(novaQtd) || novaQtd <= 0) {
            throw new Error("A quantidade deve ser maior que zero.");
        }
        this.qtdVenda = novaQtd;
    }
    getPrecoUnitario() {
        return this.precoUnitario;
    }
    getSubtotal() {
        return Number((this.qtdVenda * this.precoUnitario).toFixed(2));
    }
}
