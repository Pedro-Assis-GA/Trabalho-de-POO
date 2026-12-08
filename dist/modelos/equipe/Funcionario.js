import { ModuloSistema } from "../../enums/ModuloSistema.js";
import { Documento } from "../../validacao/Documento.js";
import { Cargo } from "./Cargo.js";
export class Funcionario {
    constructor(idFuncionario, cpfFuncionario, nomeFuncionario, senha, dataAdmissao, cargo, telefones = [], origem = "novo", autorizadoNoCaixa = false, autorizacoesIndividuais) {
        this.telefones = [];
        if (!nomeFuncionario || nomeFuncionario.trim() === "") {
            throw new Error("O nome do funcionário é obrigatório.");
        }
        if (!cpfFuncionario || cpfFuncionario.trim() === "") {
            throw new Error("O CPF do funcionário é obrigatório.");
        }
        this.idFuncionario = idFuncionario;
        this.cpfFuncionario = origem === "historico" ? cpfFuncionario.trim() : Documento.validarCPF(cpfFuncionario);
        this.nomeFuncionario = nomeFuncionario.trim();
        this.senha = senha;
        this.dataAdmissao = origem === "historico" ? dataAdmissao : Documento.validarDataISO(dataAdmissao);
        this.cargo = cargo;
        if (typeof autorizadoNoCaixa !== "boolean")
            throw new Error("Autorização de caixa inválida.");
        this.autorizacoesIndividuais = Cargo.validarPermissoes(autorizacoesIndividuais !== undefined
            ? autorizacoesIndividuais
            : autorizadoNoCaixa
                ? [ModuloSistema.CAIXA]
                : []);
        telefones.forEach((t) => this.adicionarTelefone(t));
    }
    getId() {
        return this.idFuncionario;
    }
    getIdFuncionario() {
        return this.idFuncionario;
    }
    getCpfFuncionario() {
        return this.cpfFuncionario;
    }
    getNomeFuncionario() {
        return this.nomeFuncionario;
    }
    getDataAdmissao() {
        return this.dataAdmissao;
    }
    getCargo() {
        return this.cargo;
    }
    setCargo(novoCargo) {
        this.cargo = novoCargo;
    }
    nomeCargoNormalizado() {
        return this.cargo.getNomeCargo().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase();
    }
    ehOperadorDeCaixa() { return this.cargo.permite(ModuloSistema.CAIXA); }
    ehGerente() { return /^gerente(?: |$)/.test(this.nomeCargoNormalizado()); }
    getAutorizacoesIndividuais() { return [...this.autorizacoesIndividuais]; }
    temAutorizacaoModulo(modulo) { return this.autorizacoesIndividuais.includes(Cargo.validarModulo(modulo)); }
    temAcessoModulo(modulo) { Cargo.validarModulo(modulo); return this.ehGerente() || this.cargo.permite(modulo) || this.temAutorizacaoModulo(modulo); }
    temAutorizacaoCaixa() { return this.temAutorizacaoModulo(ModuloSistema.CAIXA); }
    podeOperarCaixa() { return this.temAcessoModulo(ModuloSistema.CAIXA); }
    alterarAutorizacaoCaixa(permitir, responsavel) {
        this.alterarAutorizacaoModulo(ModuloSistema.CAIXA, permitir, responsavel);
    }
    alterarAutorizacaoModulo(modulo, permitir, responsavel) {
        Cargo.validarModulo(modulo);
        if (!responsavel.ehGerente())
            throw new Error("Somente um gerente pode conceder ou revogar autorizações.");
        if (typeof permitir !== "boolean")
            throw new Error("Autorização inválida.");
        if (this.ehGerente())
            throw new Error("Gerente já possui acesso a todos os módulos.");
        if (this.cargo.permite(modulo))
            throw new Error("Permissão já habilitada pelo cargo; autorizações individuais são complementares.");
        if (permitir === this.temAutorizacaoModulo(modulo))
            throw new Error("A autorização já está nesse estado.");
        this.autorizacoesIndividuais = permitir
            ? [...this.autorizacoesIndividuais, modulo]
            : this.autorizacoesIndividuais.filter((p) => p !== modulo);
    }
    getTelefones() {
        return [...this.telefones];
    }
    adicionarTelefone(telefone) {
        const limpo = telefone.trim();
        if (limpo && !this.telefones.includes(limpo)) {
            this.telefones.push(limpo);
        }
    }
    removerTelefone(telefone) {
        this.telefones = this.telefones.filter((t) => t !== telefone);
    }
    autenticar(senhaInformada) {
        return this.senha !== "" && this.senha === senhaInformada;
    }
    getSenha() {
        return this.senha;
    }
}
