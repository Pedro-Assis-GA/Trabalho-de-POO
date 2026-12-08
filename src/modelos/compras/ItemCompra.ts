import { Produto } from "../estoque/Produto.js";

export class ItemCompra {
    private idCompra: number;
    private produto: Produto;
    private qtdCompra: number;
    private custoUnitario: number;

    constructor(
        idCompra: number,
        produto: Produto,
        qtdCompra: number,
        custoUnitario: number
    ) {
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

    public getIdCompra(): number {
        return this.idCompra;
    }

    public getProduto(): Produto {
        return this.produto;
    }

    public getCodigoBarras(): string {
        return this.produto.getCodigoBarras();
    }

    public getQtdCompra(): number {
        return this.qtdCompra;
    }

    public getCustoUnitario(): number {
        return this.custoUnitario;
    }

    public getSubtotal(): number {
        return Number((this.qtdCompra * this.custoUnitario).toFixed(2));
    }
}
