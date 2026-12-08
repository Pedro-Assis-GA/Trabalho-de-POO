import { ModuloSistema } from "../../enums/ModuloSistema.js";
export class Cargo {
    constructor(idCargo, nomeCargo, salarioBase, permissoes = []) {
        if (!nomeCargo || nomeCargo.trim() === "") {
            throw new Error("O nome do cargo é obrigatório.");
        }
        if (!Number.isFinite(salarioBase) || salarioBase < 0) {
            throw new Error("O salário base não pode ser negativo.");
        }
        this.idCargo = idCargo;
        this.nomeCargo = nomeCargo.trim();
        this.salarioBase = salarioBase;
        this.permissoes = Cargo.validarPermissoes(permissoes);
    }
    static validarModulo(modulo) {
        if (!Object.values(ModuloSistema).includes(modulo))
            throw new Error("Módulo de autorização inválido.");
        return modulo;
    }
    static validarPermissoes(permissoes) {
        if (!Array.isArray(permissoes))
            throw new Error("Lista de permissões inválida.");
        return [...new Set(permissoes.map((p) => Cargo.validarModulo(p)))];
    }
    static permissoesLegadas(nome) {
        const normalizado = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase();
        if (normalizado === "operador de caixa")
            return [ModuloSistema.CAIXA];
        if (/^gerente(?: |$)/.test(normalizado))
            return [ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS, ModuloSistema.EQUIPE];
        if (normalizado === "auxiliar de estoque")
            return [ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS];
        return [];
    }
    getPermissoes() { return [...this.permissoes]; }
    permite(modulo) { return this.permissoes.includes(Cargo.validarModulo(modulo)); }
    getId() {
        return this.idCargo;
    }
    getIdCargo() {
        return this.idCargo;
    }
    getNomeCargo() {
        return this.nomeCargo;
    }
    setNomeCargo(nome) {
        if (!nome || nome.trim() === "") {
            throw new Error("O nome do cargo não pode ser vazio.");
        }
        this.nomeCargo = nome.trim();
    }
    getSalarioBase() {
        return this.salarioBase;
    }
    setSalarioBase(salario) {
        if (!Number.isFinite(salario) || salario < 0) {
            throw new Error("O salário base não pode ser negativo.");
        }
        this.salarioBase = salario;
    }
}
