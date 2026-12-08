import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { TipoMovimentacao } from "../../enums/TipoMovimentacao.js";
import { Funcionario } from "../equipe/Funcionario.js";
import { Produto } from "./Produto.js";

export class MovimentacaoEstoque implements EntidadeIdentificavel<number> {
    private idMovimentacao: number;
    private dataHoraMov: string;
    private tipo: TipoMovimentacao;
    private qtdMovimentacao: number;
    private produto: Produto;
    private funcionarioResponsavel: Funcionario;

    constructor(
        idMovimentacao: number,
        dataHoraMov: string,
        tipo: TipoMovimentacao,
        qtdMovimentacao: number,
        produto: Produto,
        funcionarioResponsavel: Funcionario
    ) {
        if (!Number.isFinite(qtdMovimentacao) || qtdMovimentacao < 0 || (qtdMovimentacao === 0 && tipo !== TipoMovimentacao.AJUSTE)) {
            throw new Error("A quantidade movimentada deve ser maior que zero.");
        }
        this.idMovimentacao = idMovimentacao;
        this.dataHoraMov = dataHoraMov;
        this.tipo = tipo;
        this.qtdMovimentacao = qtdMovimentacao;
        this.produto = produto;
        this.funcionarioResponsavel = funcionarioResponsavel;
    }

    public getId(): number {
        return this.idMovimentacao;
    }

    public getIdMovimentacao(): number {
        return this.idMovimentacao;
    }

    public getDataHoraMov(): string {
        return this.dataHoraMov;
    }

    public getTipo(): TipoMovimentacao {
        return this.tipo;
    }

    public getQtdMovimentacao(): number {
        return this.qtdMovimentacao;
    }

    public getProduto(): Produto {
        return this.produto;
    }

    public getCodigoBarras(): string {
        return this.produto.getCodigoBarras();
    }

    public getFuncionarioResponsavel(): Funcionario {
        return this.funcionarioResponsavel;
    }
}
