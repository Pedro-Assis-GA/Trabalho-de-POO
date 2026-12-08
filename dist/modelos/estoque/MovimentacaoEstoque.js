import { TipoMovimentacao } from "../../enums/TipoMovimentacao.js";
export class MovimentacaoEstoque {
    constructor(idMovimentacao, dataHoraMov, tipo, qtdMovimentacao, produto, funcionarioResponsavel) {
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
    getId() {
        return this.idMovimentacao;
    }
    getIdMovimentacao() {
        return this.idMovimentacao;
    }
    getDataHoraMov() {
        return this.dataHoraMov;
    }
    getTipo() {
        return this.tipo;
    }
    getQtdMovimentacao() {
        return this.qtdMovimentacao;
    }
    getProduto() {
        return this.produto;
    }
    getCodigoBarras() {
        return this.produto.getCodigoBarras();
    }
    getFuncionarioResponsavel() {
        return this.funcionarioResponsavel;
    }
}
