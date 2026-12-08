import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { Funcionario } from "../equipe/Funcionario.js";
import { Fornecedor } from "../estoque/Fornecedor.js";
import { Produto } from "../estoque/Produto.js";
import { ItemCompra } from "./ItemCompra.js";

export class Compra implements EntidadeIdentificavel<number> {
    private idCompra: number;
    private dataCompra: string;
    private valorTotal: number = 0;
    private fornecedor: Fornecedor;
    private funcionarioResponsavel: Funcionario;
    private itens: ItemCompra[] = [];

    constructor(
        idCompra: number,
        dataCompra: string,
        fornecedor: Fornecedor,
        funcionarioResponsavel: Funcionario
    ) {
        this.idCompra = idCompra;
        this.dataCompra = dataCompra;
        this.fornecedor = fornecedor;
        this.funcionarioResponsavel = funcionarioResponsavel;
    }

    public getId(): number {
        return this.idCompra;
    }

    public getIdCompra(): number {
        return this.idCompra;
    }

    public getDataCompra(): string {
        return this.dataCompra;
    }

    public getValorTotal(): number {
        return this.valorTotal;
    }

    public getFornecedor(): Fornecedor {
        return this.fornecedor;
    }

    public getFuncionarioResponsavel(): Funcionario {
        return this.funcionarioResponsavel;
    }

    public getItens(): ItemCompra[] {
        return [...this.itens];
    }

    public adicionarItem(produto: Produto, qtdCompra: number, custoUnitario: number): void {
        const novoItem = new ItemCompra(this.idCompra, produto, qtdCompra, custoUnitario);
        this.itens.push(novoItem);
        this.recalcularValorTotal();
    }

    private recalcularValorTotal(): void {
        const soma = this.itens.reduce((acc, item) => acc + item.getSubtotal(), 0);
        this.valorTotal = Number(soma.toFixed(2));
    }
}
