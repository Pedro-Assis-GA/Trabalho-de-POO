import { Produto } from "../estoque/Produto.js";

export class ItemVenda {
    private idVenda: number;
    private produto: Produto;
    private qtdVenda: number;
    private precoUnitario: number;

    constructor(
        idVenda: number,
        produto: Produto,
        qtdVenda: number,
        precoUnitario?: number
    ) {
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

    public getIdVenda(): number {
        return this.idVenda;
    }

    public getProduto(): Produto {
        return this.produto;
    }

    public getCodigoBarras(): string {
        return this.produto.getCodigoBarras();
    }

    public getQtdVenda(): number {
        return this.qtdVenda;
    }

    public setQtdVenda(novaQtd: number): void {
        if (!Number.isFinite(novaQtd) || novaQtd <= 0) {
            throw new Error("A quantidade deve ser maior que zero.");
        }
        this.qtdVenda = novaQtd;
    }

    public getPrecoUnitario(): number {
        return this.precoUnitario;
    }

    public getSubtotal(): number {
        return Number((this.qtdVenda * this.precoUnitario).toFixed(2));
    }
}
