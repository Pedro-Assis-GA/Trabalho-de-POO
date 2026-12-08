import { ItemCompra } from "./ItemCompra.js";
export class Compra {
    constructor(idCompra, dataCompra, fornecedor, funcionarioResponsavel) {
        this.valorTotal = 0;
        this.itens = [];
        this.idCompra = idCompra;
        this.dataCompra = dataCompra;
        this.fornecedor = fornecedor;
        this.funcionarioResponsavel = funcionarioResponsavel;
    }
    getId() {
        return this.idCompra;
    }
    getIdCompra() {
        return this.idCompra;
    }
    getDataCompra() {
        return this.dataCompra;
    }
    getValorTotal() {
        return this.valorTotal;
    }
    getFornecedor() {
        return this.fornecedor;
    }
    getFuncionarioResponsavel() {
        return this.funcionarioResponsavel;
    }
    getItens() {
        return [...this.itens];
    }
    adicionarItem(produto, qtdCompra, custoUnitario) {
        const novoItem = new ItemCompra(this.idCompra, produto, qtdCompra, custoUnitario);
        this.itens.push(novoItem);
        this.recalcularValorTotal();
    }
    recalcularValorTotal() {
        const soma = this.itens.reduce((acc, item) => acc + item.getSubtotal(), 0);
        this.valorTotal = Number(soma.toFixed(2));
    }
}
