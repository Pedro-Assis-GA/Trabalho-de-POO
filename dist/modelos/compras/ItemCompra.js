export class ItemCompra {
    constructor(idCompra, produto, qtdCompra, custoUnitario) {
        if (!Number.isFinite(qtdCompra) || qtdCompra <= 0) {
            throw new Error("A quantidade comprada deve ser maior que zero.");
        }
        if (!Number.isFinite(custoUnitario) || custoUnitario < 0) {
            throw new Error("O custo unitário não pode ser negativo.");
        }
        this.idCompra = idCompra;
        this.produto = produto;
        this.qtdCompra = qtdCompra;
        this.custoUnitario = custoUnitario;
    }
    getIdCompra() {
        return this.idCompra;
    }
    getProduto() {
        return this.produto;
    }
    getCodigoBarras() {
        return this.produto.getCodigoBarras();
    }
    getQtdCompra() {
        return this.qtdCompra;
    }
    getCustoUnitario() {
        return this.custoUnitario;
    }
    getSubtotal() {
        return Number((this.qtdCompra * this.custoUnitario).toFixed(2));
    }
}
