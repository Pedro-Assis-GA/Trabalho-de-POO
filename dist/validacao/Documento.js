/** Validações do domínio para novos cadastros. Não confirma titularidade do documento. */
export class Documento {
    static normalizar(valor) {
        return valor.trim().replace(/[.\-\/\s]/g, "");
    }
    static validarCPF(valor) {
        const cpf = Documento.normalizar(valor);
        if (!/^\d{11}$/.test(cpf) || /^(\d)\1+$/.test(cpf))
            throw new Error("CPF inválido.");
        for (let tamanho = 9; tamanho <= 10; tamanho++) {
            let soma = 0;
            for (let i = 0; i < tamanho; i++)
                soma += Number(cpf[i]) * (tamanho + 1 - i);
            const resto = (soma * 10) % 11;
            if ((resto === 10 ? 0 : resto) !== Number(cpf[tamanho]))
                throw new Error("CPF inválido.");
        }
        return cpf;
    }
    static validarCNPJ(valor) {
        const cnpj = Documento.normalizar(valor);
        if (!/^\d{14}$/.test(cnpj) || /^(\d)\1+$/.test(cnpj))
            throw new Error("CNPJ numérico inválido.");
        for (let tamanho = 12; tamanho <= 13; tamanho++) {
            let peso = tamanho - 7, soma = 0;
            for (let i = 0; i < tamanho; i++) {
                soma += Number(cnpj[i]) * peso--;
                if (peso === 1)
                    peso = 9;
            }
            const resto = soma % 11;
            if ((resto < 2 ? 0 : 11 - resto) !== Number(cnpj[tamanho]))
                throw new Error("CNPJ numérico inválido.");
        }
        return cnpj;
    }
    static validarDataISO(valor) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || !Number.isFinite(Date.parse(valor + "T00:00:00Z")) ||
            new Date(valor + "T00:00:00Z").toISOString().slice(0, 10) !== valor) {
            throw new Error("Data inválida. Use uma data real no formato AAAA-MM-DD.");
        }
        return valor;
    }
}
