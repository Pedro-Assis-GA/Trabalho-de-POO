import { Documento } from "../../validacao/Documento.js";

export interface RegistroCorrecaoValidade {
    id: number;
    dataHora: string;
    codigoBarras: string;
    descricaoProduto: string;
    validadeAnterior?: string;
    novaValidade: string;
    motivo: string;
    idFuncionario: number;
    nomeFuncionario: string;
}

export class CorrecaoValidade {
    private readonly registro: Readonly<RegistroCorrecaoValidade>;

    public static validarMotivo(motivo: string): string {
        if (typeof motivo !== "string" || motivo.trim().length < 5 || motivo.trim().length > 500) {
            throw new Error("Informe um motivo entre 5 e 500 caracteres para a correção.");
        }
        return motivo.trim();
    }

    constructor(registro: RegistroCorrecaoValidade) {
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

    public getRegistro(): RegistroCorrecaoValidade {
        return { ...this.registro };
    }
}
