import { Documento } from "../../validacao/Documento.js";
export class CorrecaoValidade {
    static validarMotivo(motivo) {
        if (typeof motivo !== "string" || motivo.trim().length < 5 || motivo.trim().length > 500) {
            throw new Error("Informe um motivo entre 5 e 500 caracteres para a correção.");
        }
        return motivo.trim();
    }
    constructor(registro) {
        this.registro = Object.freeze({
            id: registro.id,
            dataHora: registro.dataHora,
            codigoBarras: registro.codigoBarras,
            descricaoProduto: registro.descricaoProduto,
            validadeAnterior: registro.validadeAnterior,
            novaValidade: Documento.validarDataISO(registro.novaValidade),
            motivo: CorrecaoValidade.validarMotivo(registro.motivo),
            idFuncionario: registro.idFuncionario,
            nomeFuncionario: registro.nomeFuncionario
        });
        Object.freeze(this);
    }
    getRegistro() {
        return { ...this.registro };
    }
}
