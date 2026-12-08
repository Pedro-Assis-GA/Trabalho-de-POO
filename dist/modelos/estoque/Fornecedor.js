import { Documento } from "../../validacao/Documento.js";
export class Fornecedor {
    constructor(idFornecedor, cnpj, razaoSocial, email, telefones = [], origem = "novo", ativo = true) {
        this.telefones = [];
        if (!razaoSocial || razaoSocial.trim() === "") {
            throw new Error("A razão social do fornecedor é obrigatória.");
        }
        if (!cnpj || cnpj.trim() === "") {
            throw new Error("O CNPJ do fornecedor é obrigatório.");
        }
        this.idFornecedor = idFornecedor;
        this.cnpj = origem === "historico" ? cnpj.trim() : Documento.validarCNPJ(cnpj);
        this.razaoSocial = razaoSocial.trim();
        this.email = email.trim();
        if (typeof ativo !== "boolean")
            throw new Error("Situação do fornecedor inválida.");
        this.ativo = ativo;
        telefones.forEach((t) => this.adicionarTelefone(t));
    }
    getId() {
        return this.idFornecedor;
    }
    getIdFornecedor() {
        return this.idFornecedor;
    }
    estaAtivo() { return this.ativo; }
    inativar() {
        if (!this.ativo)
            throw new Error("Fornecedor já removido.");
        this.ativo = false;
    }
    getCnpj() {
        return this.cnpj;
    }
    getRazaoSocial() {
        return this.razaoSocial;
    }
    getEmail() {
        return this.email;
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
}
