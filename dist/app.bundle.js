// Bundle gerado automaticamente a partir do código TypeScript (POO)
(() => {

// --- Entidades.js ---
/** Validações do domínio para novos cadastros. Não confirma titularidade do documento. */
class Documento {
    static normalizar(valor) {
        return valor.trim().replace(/[.\-\/\s]/g, "");
    }
    static validarCPF(valor) {
        const cpf = Documento.normalizar(valor);
        if (!/^\d{11}$/.test(cpf) || /^(\d)\1+$/.test(cpf))
            throw new Error("CPF inválido: confira os 11 dígitos. Os dois últimos são dígitos verificadores e precisam bater com os 9 primeiros.");
        for (let tamanho = 9; tamanho <= 10; tamanho++) {
            let soma = 0;
            for (let i = 0; i < tamanho; i++)
                soma += Number(cpf[i]) * (tamanho + 1 - i);
            const resto = (soma * 10) % 11;
            if ((resto === 10 ? 0 : resto) !== Number(cpf[tamanho]))
                throw new Error("CPF inválido: confira os 11 dígitos. Os dois últimos são dígitos verificadores e precisam bater com os 9 primeiros.");
        }
        return cpf;
    }
    static validarCNPJ(valor) {
        const cnpj = Documento.normalizar(valor);
        if (!/^\d{14}$/.test(cnpj) || /^(\d)\1+$/.test(cnpj))
            throw new Error("CNPJ inválido: confira os 14 dígitos. Os dois últimos são dígitos verificadores e precisam bater com os 12 primeiros.");
        for (let tamanho = 12; tamanho <= 13; tamanho++) {
            let peso = tamanho - 7, soma = 0;
            for (let i = 0; i < tamanho; i++) {
                soma += Number(cnpj[i]) * peso--;
                if (peso === 1)
                    peso = 9;
            }
            const resto = soma % 11;
            if ((resto < 2 ? 0 : 11 - resto) !== Number(cnpj[tamanho]))
                throw new Error("CNPJ inválido: confira os 14 dígitos. Os dois últimos são dígitos verificadores e precisam bater com os 12 primeiros.");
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
var StatusCaixa;
(function (StatusCaixa) {
    StatusCaixa["LIVRE"] = "LIVRE";
    StatusCaixa["OCUPADO"] = "OCUPADO";
    StatusCaixa["MANUTENCAO"] = "MANUTENCAO";
})(StatusCaixa || (StatusCaixa = {}));
var TipoMovimentacao;
(function (TipoMovimentacao) {
    TipoMovimentacao["ENTRADA"] = "ENTRADA";
    TipoMovimentacao["SAIDA"] = "SAIDA";
    TipoMovimentacao["AJUSTE"] = "AJUSTE";
})(TipoMovimentacao || (TipoMovimentacao = {}));
class Categoria {
    constructor(idCategoria, nomeCategoria) {
        if (!nomeCategoria || nomeCategoria.trim() === "") {
            throw new Error("O nome da categoria não pode ser vazio.");
        }
        this.idCategoria = idCategoria;
        this.nomeCategoria = nomeCategoria.trim();
    }
    getId() {
        return this.idCategoria;
    }
    getIdCategoria() {
        return this.idCategoria;
    }
    getNomeCategoria() {
        return this.nomeCategoria;
    }
    setNomeCategoria(novoNome) {
        if (!novoNome || novoNome.trim() === "") {
            throw new Error("O nome da categoria não pode ser vazio.");
        }
        this.nomeCategoria = novoNome.trim();
    }
}
var ModuloSistema;
(function (ModuloSistema) {
    ModuloSistema["CAIXA"] = "CAIXA";
    ModuloSistema["ESTOQUE"] = "ESTOQUE";
    ModuloSistema["COMPRAS"] = "COMPRAS";
    ModuloSistema["EQUIPE"] = "EQUIPE";
})(ModuloSistema || (ModuloSistema = {}));
class Cargo {
    constructor(idCargo, nomeCargo, salarioBase, permissoes = []) {
        if (!nomeCargo || nomeCargo.trim() === "") {
            throw new Error("O nome do cargo é obrigatório.");
        }
        if ((!Number.isFinite(salarioBase) || salarioBase < 0)) {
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
        return [...new Set(permissoes.map(p => Cargo.validarModulo(p)))];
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
    static normalizarNome(nome) {
        return nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase();
    }
    static ehCargoDeDono(nome) {
        return /^(dono|dona|proprietari[oa]|socio|socia)(?: |$)/.test(Cargo.normalizarNome(nome));
    }
    /** Cargos de gerência (gerente ou dono). */
    static ehCargoDeGerencia(nome) {
        return /^gerente(?: |$)/.test(Cargo.normalizarNome(nome)) || Cargo.ehCargoDeDono(nome);
    }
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
        if ((!Number.isFinite(salario) || salario < 0)) {
            throw new Error("O salário base não pode ser negativo.");
        }
        this.salarioBase = salario;
    }
}
class Funcionario {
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
        this.autorizacoesIndividuais = Cargo.validarPermissoes(autorizacoesIndividuais !== undefined ? autorizacoesIndividuais : (autorizadoNoCaixa ? [ModuloSistema.CAIXA] : []));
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
    /** Dono/proprietário: autoridade acima do gerente (cargo "Dono", "Proprietário(a)" ou "Sócio(a)..."). */
    ehDono() { return Cargo.ehCargoDeDono(this.cargo.getNomeCargo()); }
    /** Gerente ou dono: o dono tem todos os poderes do gerente. */
    ehGerente() { return /^gerente(?: |$)/.test(this.nomeCargoNormalizado()) || this.ehDono(); }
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
        this.autorizacoesIndividuais = permitir ? [...this.autorizacoesIndividuais, modulo] : this.autorizacoesIndividuais.filter(p => p !== modulo);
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
    estaAtivo() { return this.desligamento === undefined; }
    getDesligamento() { return this.desligamento ? { ...this.desligamento } : undefined; }
    /** Encerra o vínculo. Regras de quem pode demitir ficam aqui; regras de operação (caixa aberto) ficam no serviço. */
    desligar(dataDesligamento, motivo, responsavel) {
        if (!responsavel.ehGerente() || !responsavel.estaAtivo())
            throw new Error("Somente um gerente ativo pode demitir funcionários.");
        if (responsavel.getIdFuncionario() === this.idFuncionario)
            throw new Error("Você não pode demitir a si mesmo. Peça a outro gerente.");
        if (!this.estaAtivo())
            throw new Error("Este funcionário já foi desligado.");
        const data = Documento.validarDataISO(dataDesligamento);
        if (/^\d{4}-\d{2}-\d{2}$/.test(this.dataAdmissao) && data < this.dataAdmissao)
            throw new Error("A data de desligamento não pode ser anterior à admissão.");
        const hoje = new Date();
        const hojeISO = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
        if (data > hojeISO)
            throw new Error("A data de desligamento não pode estar no futuro.");
        const texto = (motivo ?? "").trim();
        if (texto.length < 5 || texto.length > 500)
            throw new Error("Informe o motivo do desligamento (5 a 500 caracteres).");
        this.desligamento = Object.freeze({
            dataDesligamento: data, motivo: texto,
            idResponsavel: responsavel.getIdFuncionario(), nomeResponsavel: responsavel.getNomeFuncionario(),
            registradoEm: new Date().toISOString()
        });
    }
    /** Usado somente ao carregar dados salvos. */
    restaurarDesligamento(dados) {
        if (!dados)
            return;
        this.desligamento = Object.freeze({ ...dados });
    }
    getSenha() {
        return this.senha;
    }
}
class Fornecedor {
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
class Cliente {
    constructor(idCliente, nomeCliente, telefoneCliente, cpfCliente, origem = "novo") {
        if (!nomeCliente || nomeCliente.trim() === "") {
            throw new Error("O nome do cliente é obrigatório.");
        }
        this.idCliente = idCliente;
        this.nomeCliente = nomeCliente.trim();
        this.telefoneCliente = telefoneCliente.trim();
        this.cpfCliente = origem === "historico" ? cpfCliente.trim() : Documento.validarCPF(cpfCliente);
    }
    getId() {
        return this.idCliente;
    }
    getIdCliente() {
        return this.idCliente;
    }
    getNomeCliente() {
        return this.nomeCliente;
    }
    getTelefoneCliente() {
        return this.telefoneCliente;
    }
    getCpfCliente() {
        return this.cpfCliente;
    }
}
class FormaPagamento {
    permiteTroco() {
        return this.descricao.trim().toLocaleLowerCase("pt-BR") === "dinheiro";
    }
    constructor(idForma, descricao) {
        if (!descricao || descricao.trim() === "") {
            throw new Error("A descrição da forma de pagamento é obrigatória.");
        }
        this.idForma = idForma;
        this.descricao = descricao.trim();
    }
    getId() {
        return this.idForma;
    }
    getIdForma() {
        return this.idForma;
    }
    getDescricao() {
        return this.descricao;
    }
}
class Caixa {
    constructor(idCaixa, numeroCaixa, statusCaixa = StatusCaixa.LIVRE) {
        if ((!Number.isInteger(numeroCaixa) || numeroCaixa <= 0)) {
            throw new Error("O número do caixa deve ser maior que zero.");
        }
        this.idCaixa = idCaixa;
        this.numeroCaixa = numeroCaixa;
        this.statusCaixa = statusCaixa;
    }
    getId() {
        return this.idCaixa;
    }
    getIdCaixa() {
        return this.idCaixa;
    }
    getNumeroCaixa() {
        return this.numeroCaixa;
    }
    getStatusCaixa() {
        return this.statusCaixa;
    }
    setStatusCaixa(novoStatus) {
        this.statusCaixa = novoStatus;
    }
}


// --- EstoqueECompras.js ---

class Produto {
    constructor(codigoBarras, descricaoProduto, precoVenda, custoProduto, unidadeMedida, qtdEstoque, estoqueMinimo, categoria, dataValidade, fornecedores = [], ativo = true) {
        this.fornecedores = [];
        if (!codigoBarras || codigoBarras.trim() === "") {
            throw new Error("O código de barras do produto é obrigatório.");
        }
        if (!descricaoProduto || descricaoProduto.trim() === "") {
            throw new Error("A descrição do produto é obrigatória.");
        }
        if ((!Number.isFinite(precoVenda) || precoVenda < 0) || (!Number.isFinite(custoProduto) || custoProduto < 0)) {
            throw new Error("Preço de venda e custo não podem ser negativos.");
        }
        if ((!Number.isFinite(qtdEstoque) || qtdEstoque < 0) || (!Number.isFinite(estoqueMinimo) || estoqueMinimo < 0)) {
            throw new Error("Quantidade de estoque e estoque mínimo não podem ser negativos.");
        }
        this.codigoBarras = codigoBarras.trim();
        this.descricaoProduto = descricaoProduto.trim();
        this.precoVenda = precoVenda;
        this.custoProduto = custoProduto;
        this.unidadeMedida = unidadeMedida.trim() || "UN";
        this.qtdEstoque = qtdEstoque;
        this.estoqueMinimo = estoqueMinimo;
        this.categoria = categoria;
        if (typeof ativo !== "boolean" || (!ativo && qtdEstoque > 0))
            throw new Error("Situação do produto inválida: removido deve ter estoque zero.");
        this.ativo = ativo;
        this.dataValidade = dataValidade && dataValidade.trim() !== "" ? Documento.validarDataISO(dataValidade.trim()) : undefined;
        fornecedores.forEach((f) => this.vincularFornecedor(f));
    }
    getId() {
        return this.codigoBarras;
    }
    getCodigoBarras() {
        return this.codigoBarras;
    }
    getDescricaoProduto() {
        return this.descricaoProduto;
    }
    setDescricaoProduto(descricao) {
        if (!descricao || descricao.trim() === "") {
            throw new Error("A descrição do produto não pode ser vazia.");
        }
        this.descricaoProduto = descricao.trim();
    }
    getPrecoVenda() {
        return this.precoVenda;
    }
    setPrecoVenda(novoPreco) {
        if ((!Number.isFinite(novoPreco) || novoPreco < 0)) {
            throw new Error("O preço de venda não pode ser negativo.");
        }
        this.precoVenda = novoPreco;
    }
    getCustoProduto() {
        return this.custoProduto;
    }
    setCustoProduto(novoCusto) {
        if ((!Number.isFinite(novoCusto) || novoCusto < 0)) {
            throw new Error("O custo do produto não pode ser negativo.");
        }
        this.custoProduto = novoCusto;
    }
    getUnidadeMedida() {
        return this.unidadeMedida;
    }
    getQtdEstoque() {
        return this.qtdEstoque;
    }
    getEstoqueMinimo() {
        return this.estoqueMinimo;
    }
    setEstoqueMinimo(minimo) {
        if ((!Number.isFinite(minimo) || minimo < 0)) {
            throw new Error("O estoque mínimo não pode ser negativo.");
        }
        this.estoqueMinimo = minimo;
    }
    getDataValidade() {
        return this.dataValidade;
    }
    estaAtivo() { return this.ativo; }
    inativar() {
        if (!this.ativo)
            throw new Error("Produto já removido.");
        if (this.qtdEstoque > 0)
            throw new Error("Dê baixa no estoque antes de remover o produto.");
        this.ativo = false;
    }
    exigirAtivo() { if (!this.ativo)
        throw new Error("Produto removido não permite novas operações."); }
    corrigirDataValidade(novaData, motivo) {
        this.exigirAtivo();
        const data = Documento.validarDataISO(novaData);
        CorrecaoValidade.validarMotivo(motivo);
        if (data === this.dataValidade)
            throw new Error("A nova validade deve ser diferente da atual.");
        this.dataValidade = data;
    }
    getCategoria() {
        return this.categoria;
    }
    getFornecedores() {
        return [...this.fornecedores];
    }
    vincularFornecedor(fornecedor) {
        const jaExiste = this.fornecedores.some((f) => f.getIdFornecedor() === fornecedor.getIdFornecedor());
        if (!jaExiste) {
            this.fornecedores.push(fornecedor);
        }
    }
    abaixoDoEstoqueMinimo() {
        return this.qtdEstoque <= this.estoqueMinimo;
    }
    estaVencido(dataReferencia = new Date()) {
        if (!this.dataValidade) {
            return false;
        }
        const validade = new Date(this.dataValidade + "T23:59:59");
        return validade.getTime() < dataReferencia.getTime();
    }
    adicionarEstoque(quantidade) {
        this.exigirAtivo();
        if ((!Number.isFinite(quantidade) || quantidade <= 0)) {
            throw new Error("A quantidade de entrada no estoque deve ser maior que zero.");
        }
        this.qtdEstoque = Number((this.qtdEstoque + quantidade).toFixed(3));
    }
    removerEstoque(quantidade) {
        this.exigirAtivo();
        if ((!Number.isFinite(quantidade) || quantidade <= 0)) {
            throw new Error("A quantidade de saída do estoque deve ser maior que zero.");
        }
        if (quantidade > this.qtdEstoque) {
            throw new Error(`Estoque insuficiente para o produto "${this.descricaoProduto}". Disponível: ${this.qtdEstoque} ${this.unidadeMedida}.`);
        }
        this.qtdEstoque = Number((this.qtdEstoque - quantidade).toFixed(3));
    }
    definirEstoquePorAjuste(novaQuantidade) {
        this.exigirAtivo();
        if ((!Number.isFinite(novaQuantidade) || novaQuantidade < 0)) {
            throw new Error("A quantidade em estoque após ajuste não pode ser negativa.");
        }
        this.qtdEstoque = Number(novaQuantidade.toFixed(3));
    }
}
class CorrecaoValidade {
    static validarMotivo(motivo) {
        if (typeof motivo !== "string" || motivo.trim().length < 5 || motivo.trim().length > 500) {
            throw new Error("Informe um motivo entre 5 e 500 caracteres para a correção.");
        }
        return motivo.trim();
    }
    constructor(registro) {
        this.registro = Object.freeze({
            id: registro.id, dataHora: registro.dataHora,
            codigoBarras: registro.codigoBarras, descricaoProduto: registro.descricaoProduto,
            validadeAnterior: registro.validadeAnterior,
            novaValidade: Documento.validarDataISO(registro.novaValidade),
            motivo: CorrecaoValidade.validarMotivo(registro.motivo),
            idFuncionario: registro.idFuncionario, nomeFuncionario: registro.nomeFuncionario
        });
        Object.freeze(this);
    }
    getRegistro() { return { ...this.registro }; }
}
class MovimentacaoEstoque {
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
class ItemCompra {
    constructor(idCompra, produto, qtdCompra, custoUnitario) {
        if ((!Number.isFinite(qtdCompra) || qtdCompra <= 0)) {
            throw new Error("A quantidade comprada deve ser maior que zero.");
        }
        if ((!Number.isFinite(custoUnitario) || custoUnitario < 0)) {
            throw new Error("O custo unitário não pode ser negativo.");
        }
        this.idCompra = idCompra;
        this.produto = produto;
        this.qtdCompra = qtdCompra;
        this.custoUnitario = custoUnitario;
    }
    getIdCompra() {
        return this.idCompra;
    }
    getProduto() {
        return this.produto;
    }
    getCodigoBarras() {
        return this.produto.getCodigoBarras();
    }
    getQtdCompra() {
        return this.qtdCompra;
    }
    getCustoUnitario() {
        return this.custoUnitario;
    }
    getSubtotal() {
        return Number((this.qtdCompra * this.custoUnitario).toFixed(2));
    }
}
class Compra {
    constructor(idCompra, dataCompra, fornecedor, funcionarioResponsavel) {
        this.valorTotal = 0;
        this.itens = [];
        this.idCompra = idCompra;
        this.dataCompra = dataCompra;
        this.fornecedor = fornecedor;
        this.funcionarioResponsavel = funcionarioResponsavel;
    }
    getId() {
        return this.idCompra;
    }
    getIdCompra() {
        return this.idCompra;
    }
    getDataCompra() {
        return this.dataCompra;
    }
    getValorTotal() {
        return this.valorTotal;
    }
    getFornecedor() {
        return this.fornecedor;
    }
    getFuncionarioResponsavel() {
        return this.funcionarioResponsavel;
    }
    getItens() {
        return [...this.itens];
    }
    adicionarItem(produto, qtdCompra, custoUnitario) {
        const novoItem = new ItemCompra(this.idCompra, produto, qtdCompra, custoUnitario);
        this.itens.push(novoItem);
        this.recalcularValorTotal();
    }
    recalcularValorTotal() {
        const soma = this.itens.reduce((acc, item) => acc + item.getSubtotal(), 0);
        this.valorTotal = Number(soma.toFixed(2));
    }
}


// --- CaixaEVendas.js ---

class SessaoCaixa {
    constructor(idSessao, dataAbertura, valorInicial, funcionario, caixa, origem = "novo") {
        this.vendas = [];
        if ((!Number.isFinite(valorInicial) || valorInicial < 0)) {
            throw new Error("O valor inicial da sessão de caixa não pode ser negativo.");
        }
        if (origem === "novo" && !funcionario.podeOperarCaixa())
            throw new Error("Funcionário sem autorização para operar o caixa.");
        this.idSessao = idSessao;
        this.dataAbertura = dataAbertura;
        this.valorInicial = Number(valorInicial.toFixed(2));
        this.funcionario = funcionario;
        this.caixa = caixa;
        this.caixa.setStatusCaixa(StatusCaixa.OCUPADO);
    }
    getId() {
        return this.idSessao;
    }
    getIdSessao() {
        return this.idSessao;
    }
    getDataAbertura() {
        return this.dataAbertura;
    }
    getDataFechamento() {
        return this.dataFechamento;
    }
    getValorInicial() {
        return this.valorInicial;
    }
    getValorFinal() {
        return this.valorFinal;
    }
    getFuncionario() {
        return this.funcionario;
    }
    getIdResponsavelFechamento() { return this.idResponsavelFechamento; }
    getCaixa() {
        return this.caixa;
    }
    getVendas() {
        return [...this.vendas];
    }
    estaAberta() {
        return this.dataFechamento === undefined;
    }
    vincularVenda(venda) {
        if (!this.estaAberta()) {
            throw new Error("Não é possível registrar venda em uma sessão de caixa já fechada.");
        }
        this.vendas.push(venda);
    }
    restaurarVenda(venda) {
        this.vendas.push(venda);
    }
    calcularTotalVendas() {
        const total = this.vendas.reduce((acc, v) => acc + v.getValorTotal(), 0);
        return Number(total.toFixed(2));
    }
    calcularSaldoEsperado() {
        return Number((this.valorInicial + this.vendas.reduce((soma, venda) => soma + venda.calcularDinheiroLiquido(), 0)).toFixed(2));
    }
    calcularSaldoConsolidado() {
        return Number((this.valorInicial + this.calcularTotalVendas()).toFixed(2));
    }
    calcularTotalDigital() {
        return Number(this.vendas.reduce((soma, venda) => soma + venda.calcularTotalDigital(), 0).toFixed(2));
    }
    getEsperadoNoFechamento() { return this.esperadoNoFechamento; }
    getValorConferido() { return this.valorConferido; }
    calcularDiferencaFechamento() {
        return this.valorConferido !== undefined && this.esperadoNoFechamento !== undefined
            ? Number((this.valorConferido - this.esperadoNoFechamento).toFixed(2)) : undefined;
    }
    fecharSessao(dataFechamento, valorFinalConferido, idResponsavel) {
        if (!this.estaAberta()) {
            throw new Error("Esta sessão de caixa já foi fechada.");
        }
        if (valorFinalConferido !== undefined && (!Number.isFinite(valorFinalConferido) || valorFinalConferido < 0)) {
            throw new Error("O valor conferido deve ser um número finito não negativo.");
        }
        this.dataFechamento = dataFechamento;
        this.idResponsavelFechamento = idResponsavel;
        const saldoCalculado = this.calcularSaldoEsperado();
        this.esperadoNoFechamento = saldoCalculado;
        this.valorConferido = valorFinalConferido === undefined ? undefined : Number(valorFinalConferido.toFixed(2));
        this.valorFinal = valorFinalConferido !== undefined
            ? Number(valorFinalConferido.toFixed(2))
            : saldoCalculado;
        this.caixa.setStatusCaixa(StatusCaixa.LIVRE);
        return this.valorFinal;
    }
    restaurarFechamento(dataFechamento, valorFinal, esperadoNoFechamento, valorConferido, idResponsavel) {
        this.dataFechamento = dataFechamento;
        this.valorFinal = valorFinal;
        this.esperadoNoFechamento = esperadoNoFechamento;
        this.valorConferido = valorConferido;
        this.idResponsavelFechamento = idResponsavel;
        if (dataFechamento) {
            this.caixa.setStatusCaixa(StatusCaixa.LIVRE);
        }
        else {
            this.caixa.setStatusCaixa(StatusCaixa.OCUPADO);
        }
    }
}
class ItemVenda {
    constructor(idVenda, produto, qtdVenda, precoUnitario) {
        if ((!Number.isFinite(qtdVenda) || qtdVenda <= 0)) {
            throw new Error("A quantidade vendida deve ser maior que zero.");
        }
        const preco = precoUnitario !== undefined ? precoUnitario : produto.getPrecoVenda();
        if ((!Number.isFinite(preco) || preco < 0)) {
            throw new Error("O preço unitário não pode ser negativo.");
        }
        this.idVenda = idVenda;
        this.produto = produto;
        this.qtdVenda = qtdVenda;
        this.precoUnitario = preco;
    }
    getIdVenda() {
        return this.idVenda;
    }
    getProduto() {
        return this.produto;
    }
    getCodigoBarras() {
        return this.produto.getCodigoBarras();
    }
    getQtdVenda() {
        return this.qtdVenda;
    }
    setQtdVenda(novaQtd) {
        if ((!Number.isFinite(novaQtd) || novaQtd <= 0)) {
            throw new Error("A quantidade deve ser maior que zero.");
        }
        this.qtdVenda = novaQtd;
    }
    getPrecoUnitario() {
        return this.precoUnitario;
    }
    getSubtotal() {
        return Number((this.qtdVenda * this.precoUnitario).toFixed(2));
    }
}
class PagamentoVenda {
    constructor(idVenda, formaPagamento, valorPago) {
        if ((!Number.isFinite(valorPago) || valorPago <= 0)) {
            throw new Error("O valor pago deve ser maior que zero.");
        }
        this.idVenda = idVenda;
        this.formaPagamento = formaPagamento;
        this.valorPago = Number(valorPago.toFixed(2));
    }
    getIdVenda() {
        return this.idVenda;
    }
    getFormaPagamento() {
        return this.formaPagamento;
    }
    getIdForma() {
        return this.formaPagamento.getIdForma();
    }
    getValorPago() {
        return this.valorPago;
    }
}
class Venda {
    constructor(idVenda, dataHoraVenda, sessaoCaixa, cliente, operadorVenda) {
        this.valorTotal = 0;
        this.itens = [];
        this.pagamentos = [];
        this.idVenda = idVenda;
        this.dataHoraVenda = dataHoraVenda;
        this.sessaoCaixa = sessaoCaixa;
        this.cliente = cliente;
        this.operadorVenda = operadorVenda ?? sessaoCaixa.getFuncionario();
        this.operadorRegistrado = operadorVenda !== undefined;
    }
    getId() {
        return this.idVenda;
    }
    getIdVenda() {
        return this.idVenda;
    }
    getDataHoraVenda() {
        return this.dataHoraVenda;
    }
    getValorTotal() {
        return this.valorTotal;
    }
    getSessaoCaixa() {
        return this.sessaoCaixa;
    }
    getCliente() {
        return this.cliente;
    }
    setCliente(cliente) {
        this.cliente = cliente;
    }
    getItens() {
        return [...this.itens];
    }
    getOperadorVenda() { return this.operadorVenda; }
    getIdOperadorRegistrado() { return this.operadorRegistrado ? this.operadorVenda.getIdFuncionario() : undefined; }
    getPagamentos() {
        return [...this.pagamentos];
    }
    adicionarItem(produto, qtdVenda, precoUnitario) {
        produto.exigirAtivo();
        if (produto.estaVencido())
            throw new Error(`Produto vencido: ${produto.getDescricaoProduto()}. Venda bloqueada.`);
        if (!Number.isFinite(qtdVenda) || qtdVenda <= 0) {
            throw new Error("A quantidade vendida deve ser um número finito maior que zero.");
        }
        const existente = this.itens.find((i) => i.getCodigoBarras() === produto.getCodigoBarras());
        if (existente) {
            const novaQtd = Number((existente.getQtdVenda() + qtdVenda).toFixed(3));
            if (novaQtd > produto.getQtdEstoque()) {
                throw new Error(`Estoque insuficiente para "${produto.getDescricaoProduto()}". Disponível: ${produto.getQtdEstoque()}.`);
            }
            existente.setQtdVenda(novaQtd);
        }
        else {
            if (qtdVenda > produto.getQtdEstoque()) {
                throw new Error(`Estoque insuficiente para "${produto.getDescricaoProduto()}". Disponível: ${produto.getQtdEstoque()}.`);
            }
            const novoItem = new ItemVenda(this.idVenda, produto, qtdVenda, precoUnitario);
            this.itens.push(novoItem);
        }
        this.recalcularValorTotal();
    }
    adicionarItemSemValidarEstoque(produto, qtdVenda, precoUnitario) {
        const novoItem = new ItemVenda(this.idVenda, produto, qtdVenda, precoUnitario);
        this.itens.push(novoItem);
        this.recalcularValorTotal();
    }
    adicionarPagamento(forma, valorPago) {
        const novoPag = new PagamentoVenda(this.idVenda, forma, valorPago);
        this.pagamentos.push(novoPag);
    }
    calcularTotalPago() {
        const soma = this.pagamentos.reduce((acc, p) => acc + p.getValorPago(), 0);
        return Number(soma.toFixed(2));
    }
    calcularTroco() {
        const diferenca = Math.max(0, Math.round(this.calcularTotalPago() * 100) - Math.round(this.valorTotal * 100));
        return Math.min(diferenca, Math.round(this.calcularTotalDinheiro() * 100)) / 100;
    }
    calcularTotalDinheiro() {
        return this.pagamentos.filter(p => p.getFormaPagamento().permiteTroco())
            .reduce((soma, p) => soma + Math.round(p.getValorPago() * 100), 0) / 100;
    }
    calcularTotalDigital() {
        return this.pagamentos.filter(p => !p.getFormaPagamento().permiteTroco())
            .reduce((soma, p) => soma + Math.round(p.getValorPago() * 100), 0) / 100;
    }
    calcularDinheiroLiquido() {
        return Number((this.calcularTotalDinheiro() - this.calcularTroco()).toFixed(2));
    }
    validarVendaParaFinalizacao() {
        if (!this.operadorVenda.podeOperarCaixa())
            throw new Error("Responsável da venda sem autorização para operar o caixa.");
        if (!this.operadorVenda.ehGerente() && this.operadorVenda.getIdFuncionario() !== this.sessaoCaixa.getFuncionario().getIdFuncionario())
            throw new Error("Sessão pertence a outro funcionário.");
        if (!this.sessaoCaixa.estaAberta()) {
            throw new Error("A sessão de caixa não está aberta.");
        }
        if (this.itens.length === 0) {
            throw new Error("A venda precisa conter pelo menos um item.");
        }
        if (this.pagamentos.length === 0) {
            throw new Error("A venda precisa ter pelo menos uma forma de pagamento informada.");
        }
        if (Math.round(this.calcularTotalDigital() * 100) > Math.round(this.valorTotal * 100)) {
            throw new Error("PIX e cartões não podem ultrapassar o total da venda. Troco é permitido apenas em dinheiro.");
        }
        for (const item of this.itens) {
            item.getProduto().exigirAtivo();
            if (item.getProduto().estaVencido())
                throw new Error(`Produto vencido: ${item.getProduto().getDescricaoProduto()}. Venda bloqueada.`);
            if (item.getQtdVenda() > item.getProduto().getQtdEstoque())
                throw new Error("Estoque insuficiente na finalização da venda.");
        }
        if (this.calcularTotalPago() < this.valorTotal) {
            const faltante = (this.valorTotal - this.calcularTotalPago()).toFixed(2);
            throw new Error(`O valor pago (R$ ${this.calcularTotalPago().toFixed(2)}) é menor que o total da venda (R$ ${this.valorTotal.toFixed(2)}). Faltam R$ ${faltante}.`);
        }
    }
    recalcularValorTotal() {
        const soma = this.itens.reduce((acc, item) => acc + item.getSubtotal(), 0);
        this.valorTotal = Number(soma.toFixed(2));
    }
}


// --- GerenciadorSistema.js ---



class GerenciadorSistema {
    /**
     * @param carregarDadosPadrao carrega o estado salvo (ou a demonstração padrão)
     * @param opcoes.demoAmpliada usada somente pela interface: a demonstração recebe
     *        uma semana de vendas, mais produtos e fechamentos de caixa para os painéis.
     *        Os testes continuam usando a demonstração mínima (padrão).
     */
    constructor(carregarDadosPadrao = true, opcoes) {
        this.categorias = [];
        this.cargos = [];
        this.funcionarios = [];
        this.fornecedores = [];
        this.produtos = [];
        this.compras = [];
        this.movimentacoes = [];
        this.correcoesValidade = [];
        this.autorizacoesCaixa = [];
        this.inicializandoDemo = false;
        this.remocoes = [];
        this.sessoesSelecionadas = {};
        this.caixas = [];
        this.sessoesCaixa = [];
        this.clientes = [];
        this.formasPagamento = [];
        this.vendas = [];
        this.funcionarioLogado = null;
        this.observadores = [];
        this.avisoPersistencia = null;
        this.estadoCorrompido = false;
        this.conflitoPersistencia = false;
        this.chaveStorage = "sistema_comercio_poo_v1";
        this.demoAtualizada = false;
        this.demoAmpliada = !!opcoes?.demoAmpliada;
        if (carregarDadosPadrao && this.demoAmpliada && this.atualizarDemoDeVersaoAnterior())
            return;
        if (carregarDadosPadrao) {
            const carregouDoStorage = this.carregarEstado();
            if (!carregouDoStorage) {
                this.resetarDadosParaPadrao(false);
            }
        }
    }
    getAvisoPersistencia() { return this.avisoPersistencia; }
    /** Indica se, ao abrir, os dados de uma versão anterior da demonstração foram substituídos. */
    foiDemoAtualizada() { return this.demoAtualizada; }
    /**
     * Se o navegador guarda dados de uma demonstração de versão anterior (sem os funcionários
     * e o histórico atuais), guarda uma cópia e carrega a demonstração atual.
     * Dados ilegíveis não entram aqui: seguem o fluxo de recuperação já existente.
     */
    atualizarDemoDeVersaoAnterior() {
        let bruto;
        try {
            bruto = globalThis.localStorage?.getItem(this.chaveStorage) ?? null;
        }
        catch {
            return false;
        }
        if (bruto === null)
            return false;
        let versao;
        try {
            versao = JSON.parse(bruto)?.versaoDemo;
        }
        catch {
            return false;
        }
        if (versao === GerenciadorSistema.VERSAO_DEMO)
            return false;
        const chaveCopia = `${this.chaveStorage}_versao_anterior`;
        try {
            globalThis.localStorage.setItem(chaveCopia, bruto);
        }
        catch { /* sem espaço para a cópia: segue sem ela */ }
        this.ultimoEstadoPersistido = bruto;
        this.resetarDadosParaPadrao(false);
        if (this.avisoPersistencia) {
            // Sem espaço para as duas versões: descarta a cópia e grava a demonstração atual.
            try {
                globalThis.localStorage.removeItem(chaveCopia);
            }
            catch { /* ignora */ }
            this.avisoPersistencia = null;
            this.ultimoEstadoPersistido = undefined;
            this.salvarEstado();
        }
        this.funcionarioLogado = null;
        this.demoAtualizada = true;
        return true;
    }
    verificarConcorrencia() {
        if (this.inicializandoDemo)
            return; // montagem interna da demonstração, sem outra aba envolvida
        if (this.conflitoPersistencia)
            throw new Error("Há alterações em outra aba. Recarregue antes de continuar.");
        if (this.ultimoEstadoPersistido === undefined)
            return;
        try {
            if (globalThis.localStorage.getItem(this.chaveStorage) !== this.ultimoEstadoPersistido) {
                this.conflitoPersistencia = true;
            }
        }
        catch {
            this.avisoPersistencia = "Não foi possível conferir os dados no armazenamento. Esta operação foi bloqueada para preservar o último estado salvo. Tente novamente após recuperar o acesso.";
            for (const obs of this.observadores)
                obs.atualizar("LEITURA_PERSISTENCIA_INDISPONIVEL");
            throw new Error(this.avisoPersistencia);
        }
        if (this.conflitoPersistencia) {
            this.avisoPersistencia = "Conflito: outra aba alterou os dados. Esta operação foi bloqueada. Recarregue a página para continuar.";
            for (const obs of this.observadores)
                obs.atualizar("CONFLITO_PERSISTENCIA");
            throw new Error(this.avisoPersistencia);
        }
    }
    adicionarObservador(obs) {
        this.observadores.push(obs);
    }
    notificar(evento, dados) {
        if (this.inicializandoDemo)
            return; // a demo inteira é salva uma única vez ao final
        this.salvarEstado();
        for (const obs of this.observadores) {
            obs.atualizar(evento, dados);
        }
    }
    /** Datas retroativas só são aceitas durante a montagem da demonstração. */
    dataHoraOuAgora(dataHora) {
        return this.inicializandoDemo && dataHora ? dataHora : this.formatarDataHoraAtual();
    }
    formatarDataHoraAtual() {
        const agora = new Date();
        const data = agora.toLocaleDateString("pt-BR");
        const hora = agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
        return `${data} ${hora}`;
    }
    // ==================== AUTENTICAÇÃO E OPERADOR ATIVO ====================
    autenticarFuncionario(idFuncionario, senha) {
        this.verificarConcorrencia();
        const func = this.buscarFuncionarioAtivo(idFuncionario);
        if (!func.autenticar(senha)) {
            throw new Error("Senha incorreta para o funcionário selecionado.");
        }
        this.funcionarioLogado = func;
        this.notificar("FUNCIONARIO_AUTENTICADO", func);
        return func;
    }
    definirFuncionarioAtivo(idFuncionario) {
        this.verificarConcorrencia();
        const func = this.buscarFuncionarioAtivo(idFuncionario);
        this.funcionarioLogado = func;
        this.notificar("FUNCIONARIO_ALTERADO", func);
        return func;
    }
    autenticarPorCredencial(identificador, senha) {
        this.verificarConcorrencia();
        const bruto = identificador.trim();
        if (!bruto) {
            throw new Error("Informe o CPF ou identificador do funcionário.");
        }
        if (!senha) {
            throw new Error("Informe a senha de acesso.");
        }
        const normalizado = Documento.normalizar(bruto).toLowerCase();
        const lower = bruto.toLowerCase();
        const func = this.funcionarios.find((f) => {
            const cpfBruto = f.getCpfFuncionario().trim().toLowerCase();
            const cpfNorm = Documento.normalizar(f.getCpfFuncionario()).toLowerCase();
            return (cpfBruto === lower ||
                cpfNorm === normalizado ||
                String(f.getIdFuncionario()) === bruto);
        });
        if (!func) {
            throw new Error("Funcionário não encontrado para o CPF/identificador informado.");
        }
        if (!func.autenticar(senha)) {
            throw new Error("Senha incorreta. Confira suas credenciais e tente novamente.");
        }
        if (!func.estaAtivo())
            throw new Error(this.mensagemDesligado(func));
        this.funcionarioLogado = func;
        this.notificar("FUNCIONARIO_AUTENTICADO", func);
        return func;
    }
    encerrarSessaoUsuario() {
        this.funcionarioLogado = null;
        for (const obs of this.observadores) {
            obs.atualizar("FUNCIONARIO_DESLOGADO");
        }
    }
    obterResumoPermissoes(funcionario = this.funcionarioLogado) {
        const definicoes = [
            {
                modulo: ModuloSistema.CAIXA,
                nome: "Frente de Caixa (PDV)",
                aba: "pdv",
                descricaoAcoes: "Abrir e fechar sessões de caixa, lançar vendas, receber pagamentos e cadastrar clientes."
            },
            {
                modulo: ModuloSistema.ESTOQUE,
                nome: "Estoque & Produtos",
                aba: "estoque",
                descricaoAcoes: "Cadastrar produtos/categorias, movimentações manuais, corrigir validade e remover itens zerados."
            },
            {
                modulo: ModuloSistema.COMPRAS,
                nome: "Compras & Fornecedores",
                aba: "compras",
                descricaoAcoes: "Cadastrar/remover fornecedores e registrar compras de reposição com entrada automática."
            },
            {
                modulo: ModuloSistema.EQUIPE,
                nome: "Funcionários & Cargos",
                aba: "equipe",
                descricaoAcoes: "Cadastrar cargos e funcionários, consultar rastreabilidade e (para Gerente) gerir autorizações."
            }
        ];
        return definicoes.map((def) => {
            if (!funcionario) {
                return { ...def, permitido: false, origem: "Sem acesso" };
            }
            const origem = funcionario.ehGerente()
                ? "Gerente"
                : funcionario.getCargo().permite(def.modulo)
                    ? "Cargo"
                    : funcionario.temAutorizacaoModulo(def.modulo)
                        ? "Individual"
                        : "Sem acesso";
            return {
                ...def,
                permitido: origem !== "Sem acesso",
                origem
            };
        });
    }
    getFuncionarioLogado() {
        return this.funcionarioLogado;
    }
    listarAutorizacoesCaixa() {
        return this.listarAutorizacoes().filter(r => r.modulo === ModuloSistema.CAIXA);
    }
    listarAutorizacoes() { return this.autorizacoesCaixa.map(r => ({ ...r })); }
    verificarAcessoModulo(modulo) {
        Cargo.validarModulo(modulo);
        if (this.inicializandoDemo || this.funcionarios.length === 0)
            return;
        if (!this.funcionarioLogado?.temAcessoModulo(modulo))
            throw new Error(`Funcionário sem autorização para ${modulo}. Solicite a um gerente a liberação deste módulo em Equipe.`);
    }
    alterarAutorizacaoCaixa(idFuncionario, permitir, motivo) {
        this.alterarAutorizacao(idFuncionario, ModuloSistema.CAIXA, permitir, motivo);
    }
    alterarAutorizacao(idFuncionario, modulo, permitir, motivo) {
        this.verificarConcorrencia();
        Cargo.validarModulo(modulo);
        const gerente = this.funcionarioLogado;
        if (!gerente?.ehGerente())
            throw new Error("Somente um gerente pode conceder ou revogar autorizações.");
        const alvo = this.buscarFuncionarioAtivo(idFuncionario);
        if (typeof motivo !== "string" || motivo.trim().length < 5 || motivo.trim().length > 500)
            throw new Error("Informe um motivo entre 5 e 500 caracteres para a autorização.");
        const justificativa = motivo.trim();
        const registro = Object.freeze({
            id: this.gerarProximoId(this.autorizacoesCaixa.map(r => r.id)), dataHora: new Date().toISOString(), modulo,
            idFuncionario, nomeFuncionario: alvo.getNomeFuncionario(), idGerente: gerente.getIdFuncionario(),
            nomeGerente: gerente.getNomeFuncionario(), antes: alvo.temAutorizacaoModulo(modulo), depois: permitir, motivo: justificativa
        });
        alvo.alterarAutorizacaoModulo(modulo, permitir, gerente);
        this.autorizacoesCaixa.unshift(registro);
        this.notificar("AUTORIZACAO_CAIXA_ALTERADA", { ...registro });
    }
    verificarAcessoCaixa(idSessao, fechamento = false) {
        const ativo = this.funcionarioLogado;
        if (!ativo)
            throw new Error("Selecione um funcionário no topo.");
        if (ativo.ehGerente())
            return ativo;
        if (!ativo.podeOperarCaixa())
            throw new Error("Funcionário sem autorização para operar o caixa. Solicite a autorização de um gerente em Equipe.");
        if (idSessao !== undefined && this.buscarSessaoPorId(idSessao).getFuncionario().getIdFuncionario() !== ativo.getIdFuncionario()) {
            throw new Error("Esta sessão pertence a outro funcionário. Selecione o responsável ou encerre a sessão antes de abrir a sua.");
        }
        return ativo;
    }
    // ==================== CATEGORIAS ====================
    cadastrarCategoria(nomeCategoria) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.ESTOQUE);
        const novoId = this.gerarProximoId(this.categorias.map((c) => c.getIdCategoria()));
        const nova = new Categoria(novoId, nomeCategoria);
        this.categorias.push(nova);
        this.notificar("CATEGORIA_CADASTRADA", nova);
        return nova;
    }
    listarCategorias() {
        return [...this.categorias];
    }
    buscarCategoriaPorId(idCategoria) {
        const cat = this.categorias.find((c) => c.getIdCategoria() === idCategoria);
        if (!cat) {
            throw new Error(`Categoria ID ${idCategoria} não encontrada.`);
        }
        return cat;
    }
    // ==================== CARGOS E FUNCIONÁRIOS ====================
    /** Quando a loja tem dono ativo cadastrado, só ele cria cargos de gerência e nomeia/demite gerentes. */
    existeDonoAtivo() {
        return this.funcionarios.some(f => f.estaAtivo() && f.ehDono());
    }
    exigirDonoParaGerencia(acao) {
        if (this.inicializandoDemo || !this.existeDonoAtivo())
            return;
        if (!this.funcionarioLogado?.ehDono())
            throw new Error(`Somente o dono pode ${acao}.`);
    }
    cadastrarCargo(nomeCargo, salarioBase, permissoes = []) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.EQUIPE);
        if (Cargo.ehCargoDeGerencia(nomeCargo ?? ""))
            this.exigirDonoParaGerencia("criar cargos de gerência");
        const novoId = this.gerarProximoId(this.cargos.map((c) => c.getIdCargo()));
        const novo = new Cargo(novoId, nomeCargo, salarioBase, permissoes);
        this.cargos.push(novo);
        this.notificar("CARGO_CADASTRADO", novo);
        return novo;
    }
    listarCargos() {
        return [...this.cargos];
    }
    buscarCargoPorId(idCargo) {
        const cargo = this.cargos.find((c) => c.getIdCargo() === idCargo);
        if (!cargo) {
            throw new Error(`Cargo ID ${idCargo} não encontrado.`);
        }
        return cargo;
    }
    cadastrarFuncionario(cpf, nome, senha, dataAdmissao, idCargo, telefones) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.EQUIPE);
        const documento = Documento.validarCPF(cpf);
        const existente = this.funcionarios.find(f => Documento.normalizar(f.getCpfFuncionario()) === documento);
        if (existente) {
            throw new Error(existente.estaAtivo()
                ? "Já existe um funcionário com este CPF."
                : "Já existe um funcionário com este CPF (desligado). A readmissão não é suportada nesta versão; o histórico dele é preservado.");
        }
        const cargo = this.buscarCargoPorId(idCargo);
        if (Cargo.ehCargoDeGerencia(cargo.getNomeCargo()))
            this.exigirDonoParaGerencia("cadastrar funcionários em cargos de gerência");
        const novoId = this.gerarProximoId(this.funcionarios.map((f) => f.getIdFuncionario()));
        const func = new Funcionario(novoId, cpf, nome, senha, dataAdmissao, cargo, telefones);
        this.funcionarios.push(func);
        if (!this.funcionarioLogado) {
            this.funcionarioLogado = func;
        }
        this.notificar("FUNCIONARIO_CADASTRADO", func);
        return func;
    }
    /** Funcionários ativos; com incluirDesligados = true, também os demitidos (para histórico). */
    listarFuncionarios(incluirDesligados = false) {
        return this.funcionarios.filter(f => incluirDesligados || f.estaAtivo());
    }
    listarFuncionariosDesligados() {
        return this.funcionarios.filter(f => !f.estaAtivo())
            .sort((a, b) => (b.getDesligamento().registradoEm).localeCompare(a.getDesligamento().registradoEm));
    }
    mensagemDesligado(func) {
        const d = func.getDesligamento()?.dataDesligamento.split("-").reverse().join("/") ?? "";
        return `${func.getNomeFuncionario()} foi desligado(a) em ${d}. O acesso ao sistema está bloqueado.`;
    }
    buscarFuncionarioAtivo(idFuncionario) {
        const func = this.buscarFuncionarioPorId(idFuncionario);
        if (!func.estaAtivo())
            throw new Error(this.mensagemDesligado(func));
        return func;
    }
    /**
     * Demite (desliga) um funcionário. Somente gerente. O cadastro, as vendas, compras,
     * sessões e movimentações continuam no histórico; o acesso é bloqueado na hora.
     * Quem estiver com sessão de caixa aberta precisa ter o caixa fechado antes.
     */
    demitirFuncionario(idFuncionario, motivo, dataDesligamento) {
        this.verificarConcorrencia();
        const gerente = this.funcionarioLogado;
        if (!gerente?.ehGerente())
            throw new Error("Somente um gerente pode demitir funcionários.");
        const alvo = this.buscarFuncionarioPorId(idFuncionario);
        if (alvo.ehDono())
            throw new Error("O dono não pode ser demitido pelo sistema.");
        if (alvo.ehGerente() && gerente.getIdFuncionario() !== idFuncionario)
            this.exigirDonoParaGerencia("demitir um gerente");
        const sessaoAberta = this.sessoesCaixa.find(s => s.estaAberta() && s.getFuncionario().getIdFuncionario() === idFuncionario);
        if (sessaoAberta && alvo.estaAtivo() && gerente.getIdFuncionario() !== idFuncionario) {
            throw new Error(`${alvo.getNomeFuncionario()} está com o Caixa #${sessaoAberta.getCaixa().getNumeroCaixa()} aberto. Feche essa sessão antes de demitir.`);
        }
        const hoje = new Date();
        const data = dataDesligamento || `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
        alvo.desligar(data, motivo, gerente);
        delete this.sessoesSelecionadas[String(idFuncionario)];
        this.notificar("FUNCIONARIO_DEMITIDO", alvo);
        return alvo;
    }
    buscarFuncionarioPorId(idFuncionario) {
        const func = this.funcionarios.find((f) => f.getIdFuncionario() === idFuncionario);
        if (!func) {
            throw new Error(`Funcionário ID ${idFuncionario} não encontrado.`);
        }
        return func;
    }
    obterRastreabilidadeFuncionario(idFuncionario) {
        const funcionario = this.buscarFuncionarioPorId(idFuncionario);
        const sessoesCaixa = this.sessoesCaixa.filter((s) => s.getFuncionario().getIdFuncionario() === idFuncionario);
        const comprasRegistradas = this.compras.filter((c) => c.getFuncionarioResponsavel().getIdFuncionario() === idFuncionario);
        const movimentacoesEstoque = this.movimentacoes.filter((m) => m.getFuncionarioResponsavel().getIdFuncionario() === idFuncionario);
        return {
            funcionario,
            sessoesCaixa,
            comprasRegistradas,
            movimentacoesEstoque
        };
    }
    // ==================== FORNECEDORES ====================
    cadastrarFornecedor(cnpj, razaoSocial, email, telefones) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.COMPRAS);
        const documento = Documento.validarCNPJ(cnpj);
        if (this.fornecedores.some(f => Documento.normalizar(f.getCnpj()) === documento)) {
            throw new Error("Já existe um fornecedor com este CNPJ.");
        }
        const novoId = this.gerarProximoId(this.fornecedores.map((f) => f.getIdFornecedor()));
        const forn = new Fornecedor(novoId, cnpj, razaoSocial, email, telefones);
        this.fornecedores.push(forn);
        this.notificar("FORNECEDOR_CADASTRADO", forn);
        return forn;
    }
    listarFornecedores(incluirRemovidos = false) {
        return this.fornecedores.filter(f => incluirRemovidos || f.estaAtivo());
    }
    buscarFornecedorPorId(idFornecedor) {
        const forn = this.fornecedores.find((f) => f.getIdFornecedor() === idFornecedor);
        if (!forn) {
            throw new Error(`Fornecedor ID ${idFornecedor} não encontrado.`);
        }
        return forn;
    }
    // ==================== PRODUTOS E ESTOQUE ====================
    cadastrarProduto(codigoBarras, descricaoProduto, precoVenda, custoProduto, unidadeMedida, qtdEstoqueInicial, estoqueMinimo, idCategoria, dataValidade, idsFornecedores = [], idFuncionarioResponsavel) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.ESTOQUE);
        const existente = this.produtos.find((p) => p.getCodigoBarras() === codigoBarras.trim());
        if (existente) {
            throw new Error(`Já existe um produto com o código de barras "${codigoBarras}".`);
        }
        const categoria = this.buscarCategoriaPorId(idCategoria);
        const fornecedores = idsFornecedores.map((id) => this.buscarFornecedorPorId(id));
        if (fornecedores.some(f => !f.estaAtivo()))
            throw new Error("Fornecedor removido não pode ser vinculado a novos produtos.");
        const responsavel = idFuncionarioResponsavel !== undefined
            ? this.buscarFuncionarioAtivo(idFuncionarioResponsavel)
            : this.funcionarioLogado || this.funcionarios[0];
        if (qtdEstoqueInicial > 0 && !responsavel) {
            throw new Error("Selecione um funcionário responsável pelo estoque inicial.");
        }
        const produto = new Produto(codigoBarras, descricaoProduto, precoVenda, custoProduto, unidadeMedida, qtdEstoqueInicial, estoqueMinimo, categoria, dataValidade, fornecedores);
        this.produtos.push(produto);
        if (qtdEstoqueInicial > 0 && responsavel) {
            this.registrarMovimentacaoInterna(TipoMovimentacao.ENTRADA, qtdEstoqueInicial, produto, responsavel);
        }
        this.notificar("PRODUTO_CADASTRADO", produto);
        return produto;
    }
    listarProdutos(incluirRemovidos = false) {
        return this.produtos.filter(p => incluirRemovidos || p.estaAtivo());
    }
    listarRemocoes() { return this.remocoes.map(r => ({ ...r })); }
    prepararRemocao(tipo, referencia, descricao) {
        const responsavel = this.funcionarioLogado;
        if (!responsavel)
            throw new Error("Selecione o funcionário responsável.");
        return Object.freeze({ tipo, referencia, descricao, idFuncionario: responsavel.getIdFuncionario(), nomeFuncionario: responsavel.getNomeFuncionario(), dataHora: new Date().toISOString() });
    }
    removerProduto(codigo) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.ESTOQUE);
        const produto = this.buscarProdutoPorCodigo(codigo);
        const registro = this.prepararRemocao("PRODUTO", codigo, produto.getDescricaoProduto());
        produto.inativar();
        this.remocoes.unshift(registro);
        this.notificar("PRODUTO_REMOVIDO");
    }
    removerFornecedor(id) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.COMPRAS);
        const fornecedor = this.buscarFornecedorPorId(id);
        const registro = this.prepararRemocao("FORNECEDOR", String(id), fornecedor.getRazaoSocial());
        fornecedor.inativar();
        this.remocoes.unshift(registro);
        this.notificar("FORNECEDOR_REMOVIDO");
    }
    buscarProdutoPorCodigo(codigoBarras) {
        const prod = this.produtos.find((p) => p.getCodigoBarras() === codigoBarras.trim());
        if (!prod) {
            throw new Error(`Produto com código de barras "${codigoBarras}" não encontrado.`);
        }
        return prod;
    }
    listarProdutosAbaixoDoMinimo() {
        return this.produtos.filter((p) => p.estaAtivo() && p.abaixoDoEstoqueMinimo());
    }
    listarProdutosVencidos() {
        return this.produtos.filter((p) => p.estaAtivo() && p.getQtdEstoque() > 0 && p.estaVencido());
    }
    listarCorrecoesValidade() {
        return this.correcoesValidade.map(c => c.getRegistro());
    }
    corrigirValidadeProduto(codigo, novaData, motivo, idFuncionario) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.ESTOQUE);
        const produto = this.buscarProdutoPorCodigo(codigo);
        const funcionario = this.buscarFuncionarioAtivo(idFuncionario);
        const correcao = new CorrecaoValidade({
            id: this.gerarProximoId(this.listarCorrecoesValidade().map(c => c.id)),
            dataHora: new Date().toISOString(), codigoBarras: produto.getCodigoBarras(),
            descricaoProduto: produto.getDescricaoProduto(), validadeAnterior: produto.getDataValidade(),
            novaValidade: novaData, motivo, idFuncionario: funcionario.getIdFuncionario(),
            nomeFuncionario: funcionario.getNomeFuncionario()
        });
        produto.corrigirDataValidade(novaData, motivo);
        this.correcoesValidade.unshift(correcao);
        this.notificar("VALIDADE_CORRIGIDA", correcao.getRegistro());
        return correcao.getRegistro();
    }
    realizarAjusteEstoque(codigoBarras, tipo, quantidade, idFuncionario) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.ESTOQUE);
        if (!Object.values(TipoMovimentacao).includes(tipo) || !Number.isFinite(quantidade)) {
            throw new Error("Tipo de movimentação ou quantidade inválida.");
        }
        const produto = this.buscarProdutoPorCodigo(codigoBarras);
        const funcionario = this.buscarFuncionarioAtivo(idFuncionario);
        if (tipo === TipoMovimentacao.ENTRADA) {
            produto.adicionarEstoque(quantidade);
        }
        else if (tipo === TipoMovimentacao.SAIDA) {
            produto.removerEstoque(quantidade);
        }
        else if (tipo === TipoMovimentacao.AJUSTE) {
            produto.definirEstoquePorAjuste(quantidade);
        }
        const mov = this.registrarMovimentacaoInterna(tipo, quantidade, produto, funcionario);
        this.notificar("ESTOQUE_MOVIMENTADO", mov);
        return mov;
    }
    listarMovimentacoesEstoque() {
        return [...this.movimentacoes];
    }
    registrarMovimentacaoInterna(tipo, quantidade, produto, funcionario, dataHora) {
        const novoId = this.gerarProximoId(this.movimentacoes.map((m) => m.getIdMovimentacao()));
        const mov = new MovimentacaoEstoque(novoId, this.dataHoraOuAgora(dataHora), tipo, quantidade, produto, funcionario);
        this.movimentacoes.unshift(mov);
        return mov;
    }
    // ==================== COMPRAS DE FORNECEDORES ====================
    registrarCompra(idFornecedor, idFuncionario, itensInput, dataCompra = this.formatarDataHoraAtual()) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.COMPRAS);
        if (!itensInput || itensInput.length === 0) {
            throw new Error("A compra precisa ter ao menos um produto.");
        }
        const fornecedor = this.buscarFornecedorPorId(idFornecedor);
        if (!fornecedor.estaAtivo())
            throw new Error("Fornecedor removido não permite novas compras.");
        const funcionario = this.buscarFuncionarioAtivo(idFuncionario);
        const novoId = this.gerarProximoId(this.compras.map((c) => c.getIdCompra()));
        const compra = new Compra(novoId, dataCompra, fornecedor, funcionario);
        for (const item of itensInput) {
            const produto = this.buscarProdutoPorCodigo(item.codigoBarras);
            produto.exigirAtivo();
            compra.adicionarItem(produto, item.qtdCompra, item.custoUnitario);
        }
        // Valide toda a nota antes de alterar estoque, custos e rastreabilidade.
        for (const item of compra.getItens()) {
            const produto = item.getProduto();
            produto.adicionarEstoque(item.getQtdCompra());
            produto.setCustoProduto(item.getCustoUnitario());
            produto.vincularFornecedor(fornecedor);
            this.registrarMovimentacaoInterna(TipoMovimentacao.ENTRADA, item.getQtdCompra(), produto, funcionario, dataCompra);
        }
        this.compras.unshift(compra);
        this.notificar("COMPRA_REGISTRADA", compra);
        return compra;
    }
    listarCompras() {
        return [...this.compras];
    }
    // ==================== CAIXAS E SESSÕES DE CAIXA ====================
    cadastrarCaixa(numeroCaixa) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.CAIXA);
        if (this.caixas.some((c) => c.getNumeroCaixa() === numeroCaixa)) {
            throw new Error(`Já existe um caixa de número ${numeroCaixa}.`);
        }
        const novoId = this.gerarProximoId(this.caixas.map((c) => c.getIdCaixa()));
        const caixa = new Caixa(novoId, numeroCaixa, StatusCaixa.LIVRE);
        this.caixas.push(caixa);
        this.notificar("CAIXA_CADASTRADO", caixa);
        return caixa;
    }
    /**
     * Coloca um caixa livre em manutenção ou libera um caixa em manutenção.
     * Somente gerente; caixa com sessão aberta precisa ser fechado antes.
     */
    alterarManutencaoCaixa(idCaixa, emManutencao) {
        this.verificarConcorrencia();
        const ativo = this.funcionarioLogado;
        if (!ativo?.ehGerente())
            throw new Error("Somente um gerente pode colocar ou tirar um caixa de manutenção.");
        const caixa = this.buscarCaixaPorId(idCaixa);
        const status = caixa.getStatusCaixa();
        if (emManutencao) {
            if (status === StatusCaixa.OCUPADO)
                throw new Error(`O Caixa #${caixa.getNumeroCaixa()} está em operação. Feche a sessão antes de colocá-lo em manutenção.`);
            if (status === StatusCaixa.MANUTENCAO)
                throw new Error(`O Caixa #${caixa.getNumeroCaixa()} já está em manutenção.`);
            caixa.setStatusCaixa(StatusCaixa.MANUTENCAO);
        }
        else {
            if (status !== StatusCaixa.MANUTENCAO)
                throw new Error(`O Caixa #${caixa.getNumeroCaixa()} não está em manutenção.`);
            caixa.setStatusCaixa(StatusCaixa.LIVRE);
        }
        this.notificar("CAIXA_STATUS_ALTERADO", caixa);
        return caixa;
    }
    listarCaixas() {
        return [...this.caixas];
    }
    buscarCaixaPorId(idCaixa) {
        const caixa = this.caixas.find((c) => c.getIdCaixa() === idCaixa);
        if (!caixa) {
            throw new Error(`Caixa ID ${idCaixa} não encontrado.`);
        }
        return caixa;
    }
    abrirSessaoCaixa(idCaixa, idFuncionario, valorInicial, dataAbertura) {
        this.verificarConcorrencia();
        const caixa = this.buscarCaixaPorId(idCaixa);
        if (caixa.getStatusCaixa() !== StatusCaixa.LIVRE) {
            throw new Error(`O Caixa #${caixa.getNumeroCaixa()} não está livre (${caixa.getStatusCaixa()}).`);
        }
        const funcionario = this.buscarFuncionarioAtivo(idFuncionario);
        const ativo = this.verificarAcessoCaixa();
        if (ativo.getIdFuncionario() !== funcionario.getIdFuncionario())
            throw new Error("A sessão deve ser aberta pelo funcionário ativo.");
        const novoId = this.gerarProximoId(this.sessoesCaixa.map((s) => s.getIdSessao()));
        const sessao = new SessaoCaixa(novoId, this.dataHoraOuAgora(dataAbertura), valorInicial, funcionario, caixa);
        this.sessoesCaixa.unshift(sessao);
        this.sessoesSelecionadas[String(idFuncionario)] = sessao.getIdSessao();
        this.notificar("SESSAO_ABERTA", sessao);
        return sessao;
    }
    fecharSessaoCaixa(idSessao, valorFinalConferido, dataFechamento) {
        this.verificarConcorrencia();
        const sessao = this.buscarSessaoPorId(idSessao);
        const responsavel = this.verificarAcessoCaixa(idSessao, true);
        sessao.fecharSessao(this.dataHoraOuAgora(dataFechamento), valorFinalConferido, responsavel.getIdFuncionario());
        for (const id of Object.keys(this.sessoesSelecionadas))
            if (this.sessoesSelecionadas[id] === idSessao)
                delete this.sessoesSelecionadas[id];
        this.notificar("SESSAO_FECHADA", sessao);
        return sessao;
    }
    obterSessaoAbertaAtual() {
        return this.sessoesCaixa.find((s) => s.estaAberta());
    }
    listarSessoesAcessiveis() {
        const ativo = this.funcionarioLogado;
        if (!ativo?.podeOperarCaixa())
            return [];
        return this.sessoesCaixa.filter(s => s.estaAberta() && (ativo.ehGerente() || s.getFuncionario().getIdFuncionario() === ativo.getIdFuncionario()));
    }
    obterSessaoSelecionada() {
        const id = this.funcionarioLogado?.getIdFuncionario();
        if (id === undefined)
            return undefined;
        return this.listarSessoesAcessiveis().find(s => s.getIdSessao() === this.sessoesSelecionadas[String(id)]);
    }
    selecionarSessaoCaixa(idSessao) {
        this.verificarConcorrencia();
        const sessao = this.buscarSessaoPorId(idSessao);
        const ativo = this.verificarAcessoCaixa(idSessao);
        if (!sessao.estaAberta())
            throw new Error("Selecione uma sessão aberta.");
        this.sessoesSelecionadas[String(ativo.getIdFuncionario())] = idSessao;
        this.notificar("SESSAO_SELECIONADA");
    }
    listarSessoesCaixa() {
        return [...this.sessoesCaixa];
    }
    buscarSessaoPorId(idSessao) {
        const sessao = this.sessoesCaixa.find((s) => s.getIdSessao() === idSessao);
        if (!sessao) {
            throw new Error(`Sessão de Caixa ID ${idSessao} não encontrada.`);
        }
        return sessao;
    }
    // ==================== CLIENTES E FORMAS DE PAGAMENTO ====================
    cadastrarCliente(nome, telefone, cpf) {
        this.verificarConcorrencia();
        this.verificarAcessoModulo(ModuloSistema.CAIXA);
        const documento = Documento.validarCPF(cpf);
        if (this.clientes.some(c => Documento.normalizar(c.getCpfCliente()) === documento)) {
            throw new Error("Já existe um cliente com este CPF.");
        }
        const novoId = this.gerarProximoId(this.clientes.map((c) => c.getIdCliente()));
        const cliente = new Cliente(novoId, nome, telefone, cpf);
        this.clientes.push(cliente);
        this.notificar("CLIENTE_CADASTRADO", cliente);
        return cliente;
    }
    listarClientes() {
        return [...this.clientes];
    }
    buscarClientePorId(idCliente) {
        const cli = this.clientes.find((c) => c.getIdCliente() === idCliente);
        if (!cli) {
            throw new Error(`Cliente ID ${idCliente} não encontrado.`);
        }
        return cli;
    }
    listarFormasPagamento() {
        return [...this.formasPagamento];
    }
    buscarFormaPagamentoPorId(idForma) {
        const forma = this.formasPagamento.find((f) => f.getIdForma() === idForma);
        if (!forma) {
            throw new Error(`Forma de Pagamento ID ${idForma} não encontrada.`);
        }
        return forma;
    }
    // ==================== VENDAS (FRENTE DE CAIXA / PDV) ====================
    registrarVenda(idSessao, itensInput, pagamentosInput, idCliente, dataHora) {
        this.verificarConcorrencia();
        const sessao = this.buscarSessaoPorId(idSessao);
        const operador = this.verificarAcessoCaixa(idSessao);
        if (!sessao.estaAberta()) {
            throw new Error("A sessão de caixa informada está fechada. Abra uma sessão antes de vender.");
        }
        const cliente = idCliente ? this.buscarClientePorId(idCliente) : undefined;
        const novoId = this.gerarProximoId(this.vendas.map((v) => v.getIdVenda()));
        const venda = new Venda(novoId, this.dataHoraOuAgora(dataHora), sessao, cliente, operador);
        for (const item of itensInput) {
            const produto = this.buscarProdutoPorCodigo(item.codigoBarras);
            venda.adicionarItem(produto, item.qtdVenda);
        }
        for (const pag of pagamentosInput) {
            const forma = this.buscarFormaPagamentoPorId(pag.idForma);
            venda.adicionarPagamento(forma, pag.valorPago);
        }
        venda.validarVendaParaFinalizacao();
        // Rastrear quem realizou a venda, separadamente de quem abriu a sessão.
        for (const item of venda.getItens()) {
            const prod = item.getProduto();
            prod.removerEstoque(item.getQtdVenda());
            this.registrarMovimentacaoInterna(TipoMovimentacao.SAIDA, item.getQtdVenda(), prod, operador, dataHora);
        }
        sessao.vincularVenda(venda);
        this.vendas.unshift(venda);
        this.notificar("VENDA_REALIZADA", venda);
        return venda;
    }
    listarVendas() {
        return [...this.vendas];
    }
    resetarDadosParaPadrao(substituirEstadoCorrompido = true) {
        this.verificarConcorrencia();
        if (this.estadoCorrompido && substituirEstadoCorrompido) {
            // A ação explícita da interface confirma a substituição; preserve o original antes.
            const original = globalThis.localStorage.getItem(this.chaveStorage);
            if (original !== null) {
                globalThis.localStorage.setItem(this.chaveStorage + "_recuperacao_" + Date.now(), original);
            }
            this.ultimoEstadoPersistido = original;
            this.estadoCorrompido = false;
        }
        this.categorias = [];
        this.cargos = [];
        this.funcionarios = [];
        this.fornecedores = [];
        this.produtos = [];
        this.compras = [];
        this.movimentacoes = [];
        this.correcoesValidade = [];
        this.autorizacoesCaixa = [];
        this.remocoes = [];
        this.sessoesSelecionadas = {};
        this.caixas = [];
        this.sessoesCaixa = [];
        this.clientes = [];
        this.formasPagamento = [];
        this.vendas = [];
        this.funcionarioLogado = null;
        this.inicializandoDemo = true;
        try {
            this.popularDadosIniciais();
        }
        finally {
            this.inicializandoDemo = false;
        }
        this.notificar("SISTEMA_RESETADO");
    }
    gerarProximoId(ids) {
        if (ids.length === 0)
            return 1;
        return Math.max(...ids) + 1;
    }
    // ==================== DADOS INICIAIS DE DEMONSTRAÇÃO ====================
    popularDadosIniciais() {
        const catMercearia = new Categoria(1, "Mercearia e Grãos");
        const catLaticinios = new Categoria(2, "Laticínios e Frios");
        const catBebidas = new Categoria(3, "Bebidas");
        const catLimpeza = new Categoria(4, "Higiene e Limpeza");
        this.categorias.push(catMercearia, catLaticinios, catBebidas, catLimpeza);
        const cargoGerente = new Cargo(1, "Gerente Geral", 4200.0, [ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS, ModuloSistema.EQUIPE]);
        const cargoCaixa = new Cargo(2, "Operador de Caixa", 2150.0, [ModuloSistema.CAIXA]);
        const cargoEstoquista = new Cargo(3, "Auxiliar de Estoque", 2250.0, [ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS]);
        this.cargos.push(cargoGerente, cargoCaixa, cargoEstoquista);
        // A demonstração usa identificadores não numéricos e nenhum contato real.
        // Os identificadores de exemplo não passam pelas validações de cadastros novos.
        const senhaDemo = () => "1234";
        const funcGerente = new Funcionario(1, "DEMO-FUNC-01", "Gerente Demo", senhaDemo(), "2025-02-10", cargoGerente, [], "historico");
        const funcCaixa = new Funcionario(2, "DEMO-FUNC-02", "Operadora Demo", senhaDemo(), "2025-03-15", cargoCaixa, [], "historico");
        const funcEstoquista = new Funcionario(3, "DEMO-FUNC-03", "Estoquista Demo", senhaDemo(), "2025-04-01", cargoEstoquista, [], "historico");
        this.funcionarios.push(funcGerente, funcCaixa, funcEstoquista);
        this.funcionarioLogado = funcCaixa;
        const fornAlimentos = new Fornecedor(1, "DEMO-FORN-01", "Distribuidora Demo", "vendas@example.invalid", [], "historico");
        const fornLaticinios = new Fornecedor(2, "DEMO-FORN-02", "Laticínios Demo", "contato@example.invalid", [], "historico");
        this.fornecedores.push(fornAlimentos, fornLaticinios);
        const pArroz = new Produto("7891000100101", "Arroz Tipo 1 Pacote 5kg", 28.9, 21.5, "UN", 25, 10, catMercearia, "2027-08-15", [fornAlimentos]);
        const pFeijao = new Produto("7891000100202", "Feijão Carioca 1kg", 8.5, 5.9, "UN", 6, 12, catMercearia, "2027-05-20", [fornAlimentos]);
        const pLeite = new Produto("7891000200303", "Leite Integral UHT 1L", 5.49, 3.8, "UN", 42, 15, catLaticinios, "2027-01-10", [fornLaticinios]);
        const pIogurte = new Produto("7891000200404", "Iogurte Natural Refrigerado 170g", 3.99, 2.4, "UN", 4, 8, catLaticinios, "2026-10-01", [fornLaticinios]);
        const pDetergente = new Produto("7891000400505", "Detergente Neutro 500ml", 2.79, 1.65, "UN", 30, 10, catLimpeza, undefined, [fornAlimentos]);
        this.produtos.push(pArroz, pFeijao, pLeite, pIogurte, pDetergente);
        this.formasPagamento.push(new FormaPagamento(1, "Dinheiro"), new FormaPagamento(2, "PIX"), new FormaPagamento(3, "Cartão de Débito"), new FormaPagamento(4, "Cartão de Crédito"));
        const caixa1 = new Caixa(1, 1, StatusCaixa.LIVRE);
        const caixa2 = new Caixa(2, 2, StatusCaixa.LIVRE);
        const caixa3 = new Caixa(3, 3, StatusCaixa.MANUTENCAO);
        this.caixas.push(caixa1, caixa2, caixa3);
        const cli1 = new Cliente(1, "Cliente Demo 1", "", "DEMO-CLI-01", "historico");
        const cli2 = new Cliente(2, "Cliente Demo 2", "", "DEMO-CLI-02", "historico");
        this.clientes.push(cli1, cli2);
        // Registrar uma compra inicial e uma sessão de caixa aberta com 1 venda de exemplo
        this.registrarCompra(1, 3, [
            { codigoBarras: "7891000100101", qtdCompra: 5, custoUnitario: 21.5 },
            { codigoBarras: "7891000400505", qtdCompra: 10, custoUnitario: 1.65 }
        ], "09/11/2026 08:30");
        const sessaoDemo = this.abrirSessaoCaixa(1, 2, 150.0, this.demoAmpliada ? this.dataRelativa(0, 7, 52) : undefined);
        if (this.demoAmpliada)
            this.popularDemoAmpliada(sessaoDemo);
        this.registrarVenda(sessaoDemo.getIdSessao(), [
            { codigoBarras: "7891000100101", qtdVenda: 1 },
            { codigoBarras: "7891000200303", qtdVenda: 2 }
        ], [
            { idForma: 1, valorPago: 20.0 },
            { idForma: 2, valorPago: 19.88 }
        ], 1);
    }
    // ==================== DEMONSTRAÇÃO AMPLIADA (APENAS INTERFACE) ====================
    /** Completa 9 dígitos-base com os 2 dígitos verificadores do CPF (dados fictícios da demonstração). */
    cpfComDigitos(base) {
        const nums = base.padStart(9, "0").slice(0, 9).split("").map(Number);
        for (const tamanho of [9, 10]) {
            const soma = nums.slice(0, tamanho).reduce((t, n, i) => t + n * (tamanho + 1 - i), 0);
            nums.push(((soma * 10) % 11) % 10);
        }
        return nums.join("");
    }
    /** Data no formato usado pelo sistema (dd/mm/aaaa HH:MM), deslocada em dias a partir de hoje. */
    dataRelativa(diasAtras, hora, minuto) {
        const d = new Date();
        d.setDate(d.getDate() - diasAtras);
        d.setHours(hora, minuto, 0, 0);
        const data = d.toLocaleDateString("pt-BR");
        const hh = String(hora).padStart(2, "0");
        const mm = String(minuto).padStart(2, "0");
        return `${data} ${hh}:${mm}`;
    }
    /** Data ISO (aaaa-mm-dd) deslocada em dias a partir de hoje, para validades. */
    validadeEmDias(dias) {
        const d = new Date();
        d.setDate(d.getDate() + dias);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    /**
     * Acrescenta à demonstração mínima: mais categorias e produtos, fornecedores,
     * seis dias anteriores de vendas no Caixa 2 (com fechamento e conferência) e
     * vendas de hoje na sessão aberta do Caixa 1. Usa as mesmas regras de negócio
     * (registrarVenda, registrarCompra, abrir/fechar sessão) para manter a consistência.
     */
    popularDemoAmpliada(sessaoHoje) {
        const cat = (id) => this.buscarCategoriaPorId(id);
        const catHorti = new Categoria(5, "Hortifruti");
        const catPadaria = new Categoria(6, "Padaria");
        this.categorias.push(catHorti, catPadaria);
        const fornBebidas = new Fornecedor(3, "DEMO-FORN-03", "Bebidas Demo", "pedidos@example.invalid", [], "historico");
        const fornHorti = new Fornecedor(4, "DEMO-FORN-04", "Hortifruti Demo", "ceasa@example.invalid", [], "historico");
        this.fornecedores.push(fornBebidas, fornHorti);
        const fAlim = this.buscarFornecedorPorId(1);
        const fLat = this.buscarFornecedorPorId(2);
        const novos = [
            ["7891000300101", "Refrigerante Cola 2L", 9.99, 6.2, 70, 12, 3, this.validadeEmDias(150), fornBebidas],
            ["7891000300202", "Água Mineral sem Gás 500ml", 2.49, 0.95, 140, 24, 3, this.validadeEmDias(280), fornBebidas],
            ["7891000300303", "Suco de Uva Integral 1L", 14.9, 9.8, 18, 10, 3, this.validadeEmDias(90), fornBebidas],
            ["7891000300404", "Cerveja Pilsen Lata 350ml", 4.29, 2.7, 120, 24, 3, this.validadeEmDias(120), fornBebidas],
            ["7891000100303", "Café Torrado e Moído 500g", 18.9, 12.4, 34, 8, 1, this.validadeEmDias(200), fAlim],
            ["7891000100404", "Açúcar Refinado 1kg", 4.99, 3.3, 45, 10, 1, this.validadeEmDias(330), fAlim],
            ["7891000100505", "Óleo de Soja 900ml", 7.49, 5.1, 28, 10, 1, this.validadeEmDias(220), fAlim],
            ["7891000100606", "Macarrão Espaguete 500g", 4.59, 2.85, 50, 12, 1, this.validadeEmDias(300), fAlim],
            ["7891000200505", "Queijo Muçarela Fatiado 200g", 11.9, 7.6, 16, 6, 2, this.validadeEmDias(12), fLat],
            ["7891000200606", "Manteiga com Sal 200g", 12.49, 8.3, 22, 6, 2, this.validadeEmDias(60), fLat],
            ["7891000500101", "Banana Prata (dúzia)", 8.9, 5.0, 28, 6, 5, this.validadeEmDias(4), fornHorti],
            ["7891000500202", "Alface Crespa (unidade)", 3.49, 1.6, 20, 6, 5, this.validadeEmDias(2), fornHorti],
            ["7891000600101", "Pão Francês (pacote 10 un.)", 9.9, 4.8, 40, 10, 6, this.validadeEmDias(1), fAlim],
            ["7891000600202", "Bolo de Fubá Caseiro", 12.9, 6.5, 9, 4, 6, this.validadeEmDias(3), fAlim],
            ["7891000400606", "Sabão em Pó 1kg", 15.9, 10.2, 22, 6, 4, undefined, fAlim],
            ["7891000400707", "Papel Higiênico 12 rolos", 21.9, 14.5, 16, 8, 4, undefined, fAlim]
        ];
        for (const [codigo, desc, preco, custo, qtd, min, idCat, validade, forn] of novos) {
            this.produtos.push(new Produto(codigo, desc, preco, custo, "UN", qtd, min, cat(idCat), validade, [forn]));
        }
        // Reforça o estoque dos itens originais para suportar a semana de vendas.
        this.buscarProdutoPorCodigo("7891000100101").adicionarEstoque(14);
        this.buscarProdutoPorCodigo("7891000100202").adicionarEstoque(12);
        this.buscarProdutoPorCodigo("7891000200303").adicionarEstoque(30);
        this.buscarProdutoPorCodigo("7891000400505").adicionarEstoque(10);
        this.clientes.push(new Cliente(3, "Cliente Demo 3", "", "DEMO-CLI-03", "historico"), new Cliente(4, "Cliente Demo 4", "", "DEMO-CLI-04", "historico"));
        // Compras anteriores registradas pelo estoquista.
        this.registrarCompra(3, 3, [
            { codigoBarras: "7891000300101", qtdCompra: 24, custoUnitario: 6.2 },
            { codigoBarras: "7891000300404", qtdCompra: 48, custoUnitario: 2.7 }
        ], this.dataRelativa(5, 9, 10));
        this.registrarCompra(4, 3, [
            { codigoBarras: "7891000500101", qtdCompra: 12, custoUnitario: 5.0 },
            { codigoBarras: "7891000500202", qtdCompra: 15, custoUnitario: 1.6 }
        ], this.dataRelativa(2, 7, 40));
        // Gerador pseudoaleatório determinístico para a demo ficar igual a cada restauração.
        let semente = 20261208;
        const aleatorio = () => {
            semente = (semente * 1103515245 + 12345) % 2147483648;
            return semente / 2147483648;
        };
        const vendidoDesdeReposicao = new Map();
        const vendaveis = () => this.produtos.filter(p => p.estaAtivo() && !p.estaVencido());
        const montarVenda = (sessao, dataHora) => {
            const itens = [];
            const qtdItens = 1 + Math.floor(aleatorio() * 4);
            for (let i = 0; i < qtdItens; i++) {
                const lista = vendaveis();
                const produto = lista[Math.floor(aleatorio() * lista.length)];
                if (itens.some(it => it.codigoBarras === produto.getCodigoBarras()))
                    continue;
                const qtd = 1 + Math.floor(aleatorio() * 3);
                if (produto.getQtdEstoque() - qtd < Math.max(2, Math.floor(produto.getEstoqueMinimo() / 2)))
                    continue;
                itens.push({ codigoBarras: produto.getCodigoBarras(), qtdVenda: qtd });
            }
            if (itens.length === 0)
                return;
            const total = itens.reduce((soma, it) => soma + this.buscarProdutoPorCodigo(it.codigoBarras).getPrecoVenda() * it.qtdVenda, 0);
            const totalArred = Math.round(total * 100) / 100;
            const sorteio = aleatorio();
            const idForma = sorteio < 0.3 ? 1 : sorteio < 0.62 ? 2 : sorteio < 0.82 ? 3 : 4;
            let valorPago = totalArred;
            if (idForma === 1) {
                const notas = [5, 10, 20, 50, 100, 200];
                valorPago = notas.find(n => n >= totalArred && aleatorio() < 0.7) ?? Math.ceil(totalArred);
                if (valorPago < totalArred)
                    valorPago = Math.ceil(totalArred);
            }
            const cliente = aleatorio() < 0.3 ? 1 + Math.floor(aleatorio() * this.clientes.length) : undefined;
            this.registrarVenda(sessao.getIdSessao(), itens, [{ idForma, valorPago }], cliente, dataHora);
            for (const it of itens)
                vendidoDesdeReposicao.set(it.codigoBarras, (vendidoDesdeReposicao.get(it.codigoBarras) ?? 0) + it.qtdVenda);
        };
        // Segundo operador de caixa, para comparar desempenho nos relatórios.
        const operadoraPrincipal = this.buscarFuncionarioPorId(2);
        const segundoOperador = new Funcionario(4, "DEMO-FUNC-04", "Operador Demo 2", "1234", "2025-09-01", this.buscarCargoPorId(2), [], "historico");
        this.funcionarios.push(segundoOperador);
        // Dono da loja: acima do gerente, com painel de resultados (sem salário: recebe pelo lucro).
        const cargoDono = new Cargo(4, "Dono", 0, [ModuloSistema.CAIXA, ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS, ModuloSistema.EQUIPE]);
        this.cargos.push(cargoDono);
        this.funcionarios.push(new Funcionario(5, "DEMO-FUNC-05", "Dono Demo", "1234", "2023-06-01", cargoDono, [], "historico"));
        // Equipe da loja (pessoas fictícias com dados realistas; CPFs gerados com dígitos válidos).
        const cargoFiscal = new Cargo(5, "Fiscal de Loja", 2600, [ModuloSistema.CAIXA, ModuloSistema.ESTOQUE]);
        this.cargos.push(cargoFiscal);
        const cargo = (id) => this.buscarCargoPorId(id);
        const equipe = [
            [6, "385217490", "Roberto Almeida Nogueira", "2019-03-11", cargoDono, "(12) 99714-2280"],
            [7, "412093786", "Patrícia Souza Lima", "2021-08-02", cargo(1), "(12) 99652-0417"],
            [8, "297461835", "Juliana Ferreira Costa", "2023-02-13", cargo(2), "(12) 98820-3164"],
            [9, "506318274", "Lucas Henrique Martins", "2024-05-06", cargo(2), "(12) 99107-5532"],
            [10, "143879265", "Beatriz Oliveira Santos", "2025-01-20", cargo(2), "(12) 98245-6690"],
            [11, "620754913", "Marcos Vinícius Pereira", "2022-10-03", cargo(3), "(12) 99383-7105"],
            [12, "358906142", "Ana Clara Rodrigues", "2025-06-16", cargo(3), "(12) 98871-4429"],
            [13, "471625038", "Rafael Gomes Ribeiro", "2024-09-09", cargoFiscal, "(12) 99536-8812"]
        ];
        for (const [id, base, nome, admissao, cargoFunc, telefone] of equipe) {
            this.funcionarios.push(new Funcionario(id, this.cpfComDigitos(base), nome, "1234", admissao, cargoFunc, [telefone], "historico"));
        }
        const juliana = this.buscarFuncionarioPorId(8);
        const operadores = [operadoraPrincipal, juliana, this.buscarFuncionarioPorId(9), segundoOperador, this.buscarFuncionarioPorId(10)];
        const compradores = [3, 11, 12];
        const clientes = [
            ["Dona Cida Moreira", "(12) 3921-4410"], ["Sr. Antônio Batista", "(12) 3942-1187"], ["Fernanda Castro", "(12) 99120-7743"],
            ["Paulo Roberto Dias", "(12) 98110-2265"], ["Luciana Prado", "(12) 99674-3018"], ["José Carlos Mendes", "(12) 3933-5521"]
        ];
        clientes.forEach(([nome, tel], i) => this.clientes.push(new Cliente(5 + i, nome, tel, this.cpfComDigitos(String(203948571 + i * 1117 * 13).slice(0, 9)), "historico")));
        // Reposição semanal: o estoque compra de cada fornecedor o que está abaixo de 4x o mínimo.
        const repor = (dia) => {
            // Na última reposição a Distribuidora atrasou a entrega: sobram itens para repor hoje.
            for (const fornecedor of this.fornecedores.filter(f => f.estaAtivo() && !(dia === 2 && f.getIdFornecedor() === 1))) {
                const itens = this.produtos
                    .filter(p => p.estaAtivo() && p.getFornecedores()[0] === fornecedor && !p.estaVencido())
                    .map(p => {
                    // Repõe o que vendeu desde a última compra, com folga de 50% e o estoque mínimo.
                    const alvo = Math.max(p.getEstoqueMinimo() * 6, Math.round((vendidoDesdeReposicao.get(p.getCodigoBarras()) ?? 0) * 1.5) + p.getEstoqueMinimo());
                    return { codigoBarras: p.getCodigoBarras(), qtdCompra: alvo - p.getQtdEstoque(), custoUnitario: p.getCustoProduto() };
                })
                    .filter(i => i.qtdCompra > 0);
                if (itens.length)
                    this.registrarCompra(fornecedor.getIdFornecedor(), compradores[dia % compradores.length], itens, this.dataRelativa(dia, 7, 20));
            }
            vendidoDesdeReposicao.clear();
        };
        const caixa4 = new Caixa(4, 4, StatusCaixa.LIVRE);
        this.caixas.push(caixa4);
        // 29 dias anteriores: Caixas 2 e 4 abertos o dia todo, com fechamento conferido e alguns erros de gaveta.
        const diferencas = { "26-2": -3.5, "19-4": 2.0, "12-2": -1.2, "9-4": -4.0, "4-2": -2.5, "2-4": 1.0 };
        for (let dia = 29; dia >= 1; dia--) {
            if (dia % 3 === 2)
                repor(dia);
            const diaSemana = new Date(Date.now() - dia * 86400000).getDay();
            const fimDeSemana = diaSemana === 0 || diaSemana === 6;
            const turnos = [2, 4].map((idCaixa, k) => {
                const responsavel = operadores[(dia + k * 2) % operadores.length];
                this.funcionarioLogado = responsavel;
                return { idCaixa, responsavel, sessao: this.abrirSessaoCaixa(idCaixa, responsavel.getIdFuncionario(), 150, this.dataRelativa(dia, 7, 50 + k * 5)) };
            });
            const vendasDia = 70 + Math.floor(aleatorio() * 20) + (fimDeSemana ? 22 : 0);
            for (let v = 0; v < vendasDia; v++) {
                const turno = turnos[v % 2];
                this.funcionarioLogado = turno.responsavel;
                const minutos = 8 * 60 + 5 + Math.floor((v / vendasDia) * 11.5 * 60) + Math.floor(aleatorio() * 8);
                montarVenda(turno.sessao, this.dataRelativa(dia, Math.floor(minutos / 60), minutos % 60));
            }
            for (const turno of turnos) {
                this.funcionarioLogado = turno.responsavel;
                const esperado = turno.sessao.calcularSaldoEsperado();
                this.fecharSessaoCaixa(turno.sessao.getIdSessao(), Math.round((esperado + (diferencas[`${dia}-${turno.idCaixa}`] ?? 0)) * 100) / 100, this.dataRelativa(dia, 20, 5));
            }
        }
        this.funcionarioLogado = operadoraPrincipal;
        // Vendas de hoje na sessão aberta do Caixa 1, sempre antes do horário atual.
        const agora = new Date();
        const minutosAgora = agora.getHours() * 60 + agora.getMinutes() - 10;
        // A partir das 13h a Juliana abre o Caixa 2 para o movimento da tarde.
        let sessaoTarde;
        for (let m = 8 * 60 + 10; m < minutosAgora && m < 21 * 60; m += 16 + Math.floor(aleatorio() * 18)) {
            if (m >= 13 * 60 && !sessaoTarde) {
                this.funcionarioLogado = juliana;
                sessaoTarde = this.abrirSessaoCaixa(2, juliana.getIdFuncionario(), 120, this.dataRelativa(0, 12, 55));
            }
            const usarTarde = sessaoTarde && aleatorio() < 0.5;
            this.funcionarioLogado = usarTarde ? juliana : operadoraPrincipal;
            montarVenda(usarTarde ? sessaoTarde : sessaoHoje, this.dataRelativa(0, Math.floor(m / 60), m % 60));
        }
        this.funcionarioLogado = operadoraPrincipal;
        this.sessoesSelecionadas[String(sessaoHoje.getFuncionario().getIdFuncionario())] = sessaoHoje.getIdSessao();
    }
    // ==================== PERSISTÊNCIA EM MEMÓRIA / LOCALSTORAGE ====================
    salvarEstado() {
        if (this.estadoCorrompido || this.conflitoPersistencia)
            return;
        if (typeof globalThis === "undefined" || !("localStorage" in globalThis)) {
            this.avisoPersistencia = "Armazenamento indisponível. Alterações apenas na memória desta aba.";
            return;
        }
        try {
            this.verificarConcorrencia();
            const payload = {
                ...(this.demoAmpliada ? { versaoDemo: GerenciadorSistema.VERSAO_DEMO } : {}),
                funcionarioAtivoId: this.funcionarioLogado?.getIdFuncionario(),
                sessoesSelecionadas: { ...this.sessoesSelecionadas },
                remocoes: this.listarRemocoes(),
                categorias: this.categorias.map((c) => ({
                    idCategoria: c.getIdCategoria(),
                    nomeCategoria: c.getNomeCategoria()
                })),
                cargos: this.cargos.map((c) => ({
                    idCargo: c.getIdCargo(),
                    nomeCargo: c.getNomeCargo(),
                    salarioBase: c.getSalarioBase(), permissoes: c.getPermissoes()
                })),
                funcionarios: this.funcionarios.map((f) => ({
                    idFuncionario: f.getIdFuncionario(),
                    cpfFuncionario: f.getCpfFuncionario(),
                    nomeFuncionario: f.getNomeFuncionario(),
                    senha: f.getSenha(),
                    dataAdmissao: f.getDataAdmissao(),
                    idCargo: f.getCargo().getIdCargo(),
                    autorizadoNoCaixa: f.temAutorizacaoCaixa(),
                    autorizacoesIndividuais: f.getAutorizacoesIndividuais(),
                    telefones: f.getTelefones(),
                    ...(f.getDesligamento() ? { desligamento: f.getDesligamento() } : {})
                })),
                fornecedores: this.fornecedores.map((f) => ({
                    idFornecedor: f.getIdFornecedor(),
                    cnpj: f.getCnpj(),
                    razaoSocial: f.getRazaoSocial(),
                    ativo: f.estaAtivo(),
                    email: f.getEmail(),
                    telefones: f.getTelefones()
                })),
                produtos: this.produtos.map((p) => ({
                    codigoBarras: p.getCodigoBarras(),
                    ativo: p.estaAtivo(),
                    descricaoProduto: p.getDescricaoProduto(),
                    precoVenda: p.getPrecoVenda(),
                    custoProduto: p.getCustoProduto(),
                    unidadeMedida: p.getUnidadeMedida(),
                    qtdEstoque: p.getQtdEstoque(),
                    estoqueMinimo: p.getEstoqueMinimo(),
                    dataValidade: p.getDataValidade(),
                    idCategoria: p.getCategoria().getIdCategoria(),
                    idsFornecedores: p.getFornecedores().map((f) => f.getIdFornecedor())
                })),
                caixas: this.caixas.map((c) => ({
                    idCaixa: c.getIdCaixa(),
                    numeroCaixa: c.getNumeroCaixa(),
                    statusCaixa: c.getStatusCaixa()
                })),
                clientes: this.clientes.map((c) => ({
                    idCliente: c.getIdCliente(),
                    nomeCliente: c.getNomeCliente(),
                    telefoneCliente: c.getTelefoneCliente(),
                    cpfCliente: c.getCpfCliente()
                })),
                formasPagamento: this.formasPagamento.map((f) => ({
                    idForma: f.getIdForma(),
                    descricao: f.getDescricao()
                })),
                compras: this.compras.map((c) => ({
                    idCompra: c.getIdCompra(),
                    dataCompra: c.getDataCompra(),
                    idFornecedor: c.getFornecedor().getIdFornecedor(),
                    idFuncionario: c.getFuncionarioResponsavel().getIdFuncionario(),
                    itens: c.getItens().map((i) => ({
                        codigoBarras: i.getCodigoBarras(),
                        qtdCompra: i.getQtdCompra(),
                        custoUnitario: i.getCustoUnitario()
                    }))
                })),
                correcoesValidade: this.listarCorrecoesValidade(),
                autorizacoesCaixa: this.listarAutorizacoes(),
                movimentacoes: this.movimentacoes.map((m) => ({
                    idMovimentacao: m.getIdMovimentacao(),
                    dataHoraMov: m.getDataHoraMov(),
                    tipo: m.getTipo(),
                    qtdMovimentacao: m.getQtdMovimentacao(),
                    codigoBarras: m.getCodigoBarras(),
                    idFuncionario: m.getFuncionarioResponsavel().getIdFuncionario()
                })),
                sessoesCaixa: this.sessoesCaixa.map((s) => ({
                    idSessao: s.getIdSessao(),
                    dataAbertura: s.getDataAbertura(),
                    dataFechamento: s.getDataFechamento(),
                    valorInicial: s.getValorInicial(),
                    valorFinal: s.getValorFinal(),
                    esperadoNoFechamento: s.getEsperadoNoFechamento(),
                    valorConferido: s.getValorConferido(),
                    idResponsavelFechamento: s.getIdResponsavelFechamento(),
                    idFuncionario: s.getFuncionario().getIdFuncionario(),
                    idCaixa: s.getCaixa().getIdCaixa()
                })),
                vendas: this.vendas.map((v) => ({
                    idVenda: v.getIdVenda(),
                    dataHoraVenda: v.getDataHoraVenda(),
                    idSessao: v.getSessaoCaixa().getIdSessao(),
                    idOperadorVenda: v.getIdOperadorRegistrado(),
                    idCliente: v.getCliente()?.getIdCliente(),
                    itens: v.getItens().map((i) => ({
                        codigoBarras: i.getCodigoBarras(),
                        qtdVenda: i.getQtdVenda(),
                        precoUnitario: i.getPrecoUnitario()
                    })),
                    pagamentos: v.getPagamentos().map((p) => ({
                        idForma: p.getIdForma(),
                        valorPago: p.getValorPago()
                    }))
                }))
            };
            const serializado = JSON.stringify(payload);
            globalThis.localStorage.setItem(this.chaveStorage, serializado);
            this.ultimoEstadoPersistido = serializado;
            this.avisoPersistencia = null;
        }
        catch {
            if (!this.conflitoPersistencia)
                this.avisoPersistencia = "Não foi possível salvar. Alterações estão apenas na memória desta aba e podem ser perdidas ao fechar ou recarregar. O último estado salvo foi preservado.";
        }
    }
    carregarEstado() {
        if (typeof globalThis === "undefined" || !("localStorage" in globalThis)) {
            return false;
        }
        try {
            const bruto = globalThis.localStorage.getItem(this.chaveStorage);
            this.ultimoEstadoPersistido = bruto;
            if (bruto === null)
                return false;
            const dados = JSON.parse(bruto);
            this.categorias = dados.categorias.map((c) => new Categoria(c.idCategoria, c.nomeCategoria));
            this.cargos = dados.cargos.map((c) => new Cargo(c.idCargo, c.nomeCargo, c.salarioBase, Object.prototype.hasOwnProperty.call(c, "permissoes") ? c.permissoes : Cargo.permissoesLegadas(c.nomeCargo)));
            this.funcionarios = dados.funcionarios.map((f) => {
                const func = new Funcionario(f.idFuncionario, f.cpfFuncionario, f.nomeFuncionario, (/^DEMO-FUNC-0[123]$/i.test(String(f.cpfFuncionario || "").trim()) && (!f.senha || (typeof f.senha === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(f.senha)))) ? "1234" : f.senha, f.dataAdmissao, this.buscarCargoPorId(f.idCargo), f.telefones, "historico", f.autorizadoNoCaixa ?? false, Object.prototype.hasOwnProperty.call(f, "autorizacoesIndividuais") ? f.autorizacoesIndividuais : undefined);
                func.restaurarDesligamento(f.desligamento);
                return func;
            });
            this.funcionarioLogado = this.funcionarios.find(f => f.estaAtivo() && f.getIdFuncionario() === dados.funcionarioAtivoId) || this.funcionarios.find(f => f.estaAtivo()) || null;
            this.fornecedores = dados.fornecedores.map((f) => new Fornecedor(f.idFornecedor, f.cnpj, f.razaoSocial, f.email, f.telefones, "historico", f.ativo ?? true));
            this.produtos = dados.produtos.map((p) => new Produto(p.codigoBarras, p.descricaoProduto, p.precoVenda, p.custoProduto, p.unidadeMedida, p.qtdEstoque, p.estoqueMinimo, this.buscarCategoriaPorId(p.idCategoria), p.dataValidade, (p.idsFornecedores || []).map((id) => this.buscarFornecedorPorId(id)), p.ativo ?? true));
            this.caixas = dados.caixas.map((c) => new Caixa(c.idCaixa, c.numeroCaixa, c.statusCaixa));
            this.clientes = dados.clientes.map((c) => new Cliente(c.idCliente, c.nomeCliente, c.telefoneCliente, c.cpfCliente, "historico"));
            this.formasPagamento = dados.formasPagamento.map((f) => new FormaPagamento(f.idForma, f.descricao));
            this.compras = dados.compras.map((c) => {
                const compra = new Compra(c.idCompra, c.dataCompra, this.buscarFornecedorPorId(c.idFornecedor), this.buscarFuncionarioPorId(c.idFuncionario));
                for (const item of c.itens) {
                    compra.adicionarItem(this.buscarProdutoPorCodigo(item.codigoBarras), item.qtdCompra, item.custoUnitario);
                }
                return compra;
            });
            this.correcoesValidade = (dados.correcoesValidade ?? []).map((c) => new CorrecaoValidade(c));
            this.autorizacoesCaixa = (dados.autorizacoesCaixa ?? []).map((r) => Object.freeze({
                id: r.id, dataHora: r.dataHora, idFuncionario: r.idFuncionario, nomeFuncionario: r.nomeFuncionario,
                modulo: Cargo.validarModulo(Object.prototype.hasOwnProperty.call(r, "modulo") ? r.modulo : ModuloSistema.CAIXA),
                idGerente: r.idGerente, nomeGerente: r.nomeGerente, antes: r.antes, depois: r.depois, motivo: r.motivo
            }));
            this.movimentacoes = dados.movimentacoes.map((m) => new MovimentacaoEstoque(m.idMovimentacao, m.dataHoraMov, m.tipo, m.qtdMovimentacao, this.buscarProdutoPorCodigo(m.codigoBarras), this.buscarFuncionarioPorId(m.idFuncionario)));
            this.sessoesCaixa = dados.sessoesCaixa.map((s) => {
                const sessao = new SessaoCaixa(s.idSessao, s.dataAbertura, s.valorInicial, this.buscarFuncionarioPorId(s.idFuncionario), this.buscarCaixaPorId(s.idCaixa), "historico");
                sessao.restaurarFechamento(s.dataFechamento, s.valorFinal, s.esperadoNoFechamento, s.valorConferido, s.idResponsavelFechamento);
                return sessao;
            });
            this.vendas = dados.vendas.map((v) => {
                const sessao = this.buscarSessaoPorId(v.idSessao);
                const cli = v.idCliente ? this.buscarClientePorId(v.idCliente) : undefined;
                const venda = new Venda(v.idVenda, v.dataHoraVenda, sessao, cli, v.idOperadorVenda === undefined ? undefined : this.buscarFuncionarioPorId(v.idOperadorVenda));
                for (const i of v.itens) {
                    venda.adicionarItemSemValidarEstoque(this.buscarProdutoPorCodigo(i.codigoBarras), i.qtdVenda, i.precoUnitario);
                }
                for (const p of v.pagamentos) {
                    venda.adicionarPagamento(this.buscarFormaPagamentoPorId(p.idForma), p.valorPago);
                }
                sessao.restaurarVenda(venda);
                return venda;
            });
            // A ordem histórica de sessões não pode sobrescrever o estado atual do caixa.
            this.remocoes = (dados.remocoes ?? []).map((r) => Object.freeze({ tipo: r.tipo, referencia: r.referencia, descricao: r.descricao, idFuncionario: r.idFuncionario, nomeFuncionario: r.nomeFuncionario, dataHora: r.dataHora }));
            this.sessoesSelecionadas = {};
            if (dados.sessoesSelecionadas !== undefined) {
                if (!dados.sessoesSelecionadas || Array.isArray(dados.sessoesSelecionadas) || typeof dados.sessoesSelecionadas !== "object")
                    throw new Error("Seleção de sessões inválida.");
                for (const [funcionario, idSessao] of Object.entries(dados.sessoesSelecionadas)) {
                    this.buscarFuncionarioPorId(Number(funcionario));
                    const sessao = this.buscarSessaoPorId(Number(idSessao));
                    if (sessao.estaAberta())
                        this.sessoesSelecionadas[funcionario] = sessao.getIdSessao();
                }
            }
            else {
                // Legado: adotar somente uma sessão inequívoca do próprio responsável.
                for (const f of this.funcionarios) {
                    const proprias = this.sessoesCaixa.filter(s => s.estaAberta() && s.getFuncionario() === f);
                    if (proprias.length === 1)
                        this.sessoesSelecionadas[String(f.getIdFuncionario())] = proprias[0].getIdSessao();
                }
            }
            for (const caixa of this.caixas) {
                const ocupada = this.sessoesCaixa.some(s => s.estaAberta() && s.getCaixa() === caixa);
                if (ocupada)
                    caixa.setStatusCaixa(StatusCaixa.OCUPADO);
            }
            return true;
        }
        catch {
            this.estadoCorrompido = true;
            this.avisoPersistencia = "Não foi possível carregar os dados salvos. O original foi preservado e não será sobrescrito automaticamente. A demonstração está apenas na memória. Recarregue após recuperar os dados ou use Restaurar Dados Demo para substituir com cópia de recuperação.";
            return false;
        }
    }
}
/** Versão dos dados da demonstração ampliada. Aumente ao mudar a demo para os navegadores recarregarem. */
GerenciadorSistema.VERSAO_DEMO = 5;


// --- RelatoriosGerenciais.js ---
/**
 * Consultas analíticas somente de leitura sobre o GerenciadorSistema.
 * Separa relatórios (leitura/agregação) das regras de negócio (escrita),
 * na mesma linha das Views SQL previstas para a etapa de banco de dados.
 */
class RelatoriosGerenciais {
    constructor(sistema) {
        this.sistema = sistema;
    }
    /** Converte "dd/mm/aaaa HH:MM" (formato do sistema) em Date. */
    static converterDataHora(texto) {
        const m = /^(\d{2})\/(\d{2})\/(\d{4})(?:,?\s+(\d{2}):(\d{2}))?/.exec(texto.trim());
        if (!m)
            return null;
        return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] ?? 0), Number(m[5] ?? 0));
    }
    static inicioDoDia(data) {
        return new Date(data.getFullYear(), data.getMonth(), data.getDate());
    }
    inicioDoPeriodo(periodo, referencia = new Date()) {
        const hoje = RelatoriosGerenciais.inicioDoDia(referencia);
        if (periodo === "hoje")
            return hoje;
        if (periodo === "7d")
            return new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 6);
        if (periodo === "30d")
            return new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 29);
        return null;
    }
    vendasDoPeriodo(periodo) {
        const inicio = this.inicioDoPeriodo(periodo);
        return this.sistema.listarVendas().filter(v => {
            if (!inicio)
                return true;
            const data = RelatoriosGerenciais.converterDataHora(v.getDataHoraVenda());
            return !!data && data >= inicio;
        });
    }
    /** Vendas de um dia específico (0 = hoje, 1 = ontem...). */
    vendasDoDia(diasAtras) {
        const alvo = RelatoriosGerenciais.inicioDoDia(new Date());
        alvo.setDate(alvo.getDate() - diasAtras);
        return this.sistema.listarVendas().filter(v => {
            const data = RelatoriosGerenciais.converterDataHora(v.getDataHoraVenda());
            return !!data && RelatoriosGerenciais.inicioDoDia(data).getTime() === alvo.getTime();
        });
    }
    resumir(vendas) {
        let faturamento = 0, custo = 0, itens = 0;
        for (const venda of vendas) {
            faturamento += venda.getValorTotal();
            for (const item of venda.getItens()) {
                itens += item.getQtdVenda();
                custo += item.getProduto().getCustoProduto() * item.getQtdVenda();
            }
        }
        const margem = faturamento - custo;
        return {
            faturamento: this.arred(faturamento),
            qtdVendas: vendas.length,
            ticketMedio: vendas.length ? this.arred(faturamento / vendas.length) : 0,
            itensVendidos: itens,
            custoEstimado: this.arred(custo),
            margemBruta: this.arred(margem),
            margemPercentual: faturamento > 0 ? (margem / faturamento) * 100 : 0
        };
    }
    /** Faturamento dia a dia dos últimos N dias (inclui hoje). */
    seriePorDia(dias) {
        const nomes = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
        const serie = [];
        for (let i = dias - 1; i >= 0; i--) {
            const data = RelatoriosGerenciais.inicioDoDia(new Date());
            data.setDate(data.getDate() - i);
            const vendas = this.vendasDoDia(i);
            const resumo = this.resumir(vendas);
            serie.push({
                rotulo: i === 0 ? "hoje" : `${nomes[data.getDay()]} ${data.getDate()}`,
                valor: resumo.faturamento,
                quantidade: vendas.length,
                lucro: resumo.margemBruta
            });
        }
        return serie;
    }
    /** Distribuição das vendas por hora do dia (movimento da loja). */
    seriePorHora(vendas, inicio = 7, fim = 21) {
        const serie = [];
        for (let h = inicio; h <= fim; h++)
            serie.push({ rotulo: `${h}h`, valor: 0, quantidade: 0 });
        for (const v of vendas) {
            const data = RelatoriosGerenciais.converterDataHora(v.getDataHoraVenda());
            if (!data)
                continue;
            const ponto = serie[data.getHours() - inicio];
            if (ponto) {
                ponto.valor = this.arred(ponto.valor + v.getValorTotal());
                ponto.quantidade++;
            }
        }
        return serie;
    }
    /** Valor efetivamente recebido por forma (dinheiro descontando o troco). */
    porFormaPagamento(vendas) {
        const mapa = new Map();
        for (const forma of this.sistema.listarFormasPagamento()) {
            mapa.set(forma.getDescricao(), { nome: forma.getDescricao(), valor: 0, quantidade: 0 });
        }
        for (const venda of vendas) {
            const troco = venda.calcularTroco();
            for (const pag of venda.getPagamentos()) {
                const nome = pag.getFormaPagamento().getDescricao();
                const linha = mapa.get(nome) ?? { nome, valor: 0, quantidade: 0 };
                const liquido = pag.getFormaPagamento().permiteTroco() ? pag.getValorPago() - troco : pag.getValorPago();
                linha.valor = this.arred(linha.valor + Math.max(0, liquido));
                linha.quantidade++;
                mapa.set(nome, linha);
            }
        }
        return [...mapa.values()];
    }
    topProdutos(vendas, limite = 5) {
        const mapa = new Map();
        for (const venda of vendas) {
            for (const item of venda.getItens()) {
                const nome = item.getProduto().getDescricaoProduto();
                const linha = mapa.get(nome) ?? { nome, valor: 0, quantidade: 0 };
                linha.valor = this.arred(linha.valor + item.getSubtotal());
                linha.quantidade += item.getQtdVenda();
                mapa.set(nome, linha);
            }
        }
        return [...mapa.values()].sort((a, b) => b.valor - a.valor).slice(0, limite);
    }
    porCategoria(vendas) {
        const mapa = new Map();
        for (const venda of vendas) {
            for (const item of venda.getItens()) {
                const nome = item.getProduto().getCategoria().getNomeCategoria();
                const linha = mapa.get(nome) ?? { nome, valor: 0, quantidade: 0 };
                linha.valor = this.arred(linha.valor + item.getSubtotal());
                linha.quantidade += item.getQtdVenda();
                mapa.set(nome, linha);
            }
        }
        return [...mapa.values()].sort((a, b) => b.valor - a.valor);
    }
    porOperador(vendas) {
        const mapa = new Map();
        for (const venda of vendas) {
            const nome = venda.getOperadorVenda().getNomeFuncionario();
            const linha = mapa.get(nome) ?? { nome, valor: 0, quantidade: 0 };
            linha.valor = this.arred(linha.valor + venda.getValorTotal());
            linha.quantidade++;
            mapa.set(nome, linha);
        }
        return [...mapa.values()].sort((a, b) => b.valor - a.valor);
    }
    /** Sessões fechadas, da mais recente para a mais antiga. */
    fechamentos() {
        const instante = (s) => RelatoriosGerenciais.converterDataHora(s.getDataFechamento() ?? "")?.getTime() ?? 0;
        return this.sistema.listarSessoesCaixa()
            .filter(s => !s.estaAberta())
            .sort((a, b) => instante(b) - instante(a) || b.getIdSessao() - a.getIdSessao())
            .map(sessao => ({
            sessao,
            esperado: sessao.getEsperadoNoFechamento(),
            conferido: sessao.getValorConferido(),
            diferenca: sessao.calcularDiferencaFechamento()
        }));
    }
    valorEmEstoque() {
        const produtos = this.sistema.listarProdutos();
        return {
            custo: this.arred(produtos.reduce((s, p) => s + p.getCustoProduto() * p.getQtdEstoque(), 0)),
            venda: this.arred(produtos.reduce((s, p) => s + p.getPrecoVenda() * p.getQtdEstoque(), 0)),
            unidades: produtos.reduce((s, p) => s + p.getQtdEstoque(), 0),
            produtos: produtos.length
        };
    }
    /** Dias até o vencimento (negativo = vencido); undefined quando não perecível. */
    static diasParaVencer(produto, referencia = new Date()) {
        const validade = produto.getDataValidade();
        if (!validade)
            return undefined;
        const [a, m, d] = validade.split("-").map(Number);
        const alvo = new Date(a, m - 1, d);
        return Math.round((alvo.getTime() - RelatoriosGerenciais.inicioDoDia(referencia).getTime()) / 86400000);
    }
    /** Produtos com saldo que vencem dentro do prazo (ainda não vencidos). */
    produtosAVencer(dias = 7) {
        return this.sistema.listarProdutos()
            .filter(p => {
            const restante = RelatoriosGerenciais.diasParaVencer(p);
            return p.getQtdEstoque() > 0 && !p.estaVencido() && restante !== undefined && restante <= dias;
        })
            .sort((a, b) => (RelatoriosGerenciais.diasParaVencer(a) ?? 0) - (RelatoriosGerenciais.diasParaVencer(b) ?? 0));
    }
    /** Sugere repor até o dobro do estoque mínimo, com o custo e fornecedor atuais. */
    sugestaoReposicao() {
        return this.sistema.listarProdutosAbaixoDoMinimo().map(produto => {
            const fornecedor = produto.getFornecedores().find(f => f.estaAtivo());
            return {
                produto,
                qtdSugerida: Math.max(1, produto.getEstoqueMinimo() * 2 - produto.getQtdEstoque()),
                custoUnitario: produto.getCustoProduto(),
                idFornecedor: fornecedor?.getIdFornecedor(),
                nomeFornecedor: fornecedor?.getRazaoSocial() ?? "Sem fornecedor ativo"
            };
        });
    }
    /** Exporta as vendas em CSV (separador ;, compatível com Excel em pt-BR). */
    vendasEmCsv(vendas) {
        const linhas = [["Venda", "Data/Hora", "Caixa", "Operador", "Cliente", "Itens", "Pagamentos", "Total"].join(";")];
        const campo = (t) => `"${t.replace(/"/g, '""')}"`;
        for (const v of vendas) {
            linhas.push([
                String(v.getIdVenda()),
                campo(v.getDataHoraVenda()),
                String(v.getSessaoCaixa().getCaixa().getNumeroCaixa()),
                campo(v.getOperadorVenda().getNomeFuncionario()),
                campo(v.getCliente()?.getNomeCliente() ?? ""),
                campo(v.getItens().map(i => `${i.getQtdVenda()}x ${i.getProduto().getDescricaoProduto()}`).join(", ")),
                campo(v.getPagamentos().map(p => `${p.getFormaPagamento().getDescricao()} ${p.getValorPago().toFixed(2)}`).join(" + ")),
                v.getValorTotal().toFixed(2).replace(".", ",")
            ].join(";"));
        }
        return linhas.join("\r\n");
    }
    // ==================== VISÃO DO DONO ====================
    noPeriodo(dataHora, periodo) {
        const inicio = this.inicioDoPeriodo(periodo);
        if (!inicio)
            return true;
        const data = RelatoriosGerenciais.converterDataHora(dataHora);
        return !!data && data >= inicio;
    }
    /** Vendas entre N e M dias atrás (ex.: 7 a 13 = a semana anterior à atual). */
    vendasEntreDias(deDiasAtras, ateDiasAtras) {
        const lista = [];
        for (let d = deDiasAtras; d <= ateDiasAtras; d++)
            lista.push(...this.vendasDoDia(d));
        return lista;
    }
    /** Lucro bruto por produto com classificação ABC pelo faturamento (A = 80%, B = até 95%). */
    lucroPorProduto(vendas) {
        const mapa = new Map();
        for (const venda of vendas) {
            for (const item of venda.getItens()) {
                const p = item.getProduto();
                const linha = mapa.get(p.getCodigoBarras()) ?? { nome: p.getDescricaoProduto(), categoria: p.getCategoria().getNomeCategoria(), quantidade: 0, receita: 0, custo: 0, lucro: 0, margem: 0, classeABC: "C" };
                linha.quantidade += item.getQtdVenda();
                linha.receita += item.getSubtotal();
                linha.custo += p.getCustoProduto() * item.getQtdVenda();
                mapa.set(p.getCodigoBarras(), linha);
            }
        }
        const linhas = [...mapa.values()].sort((a, b) => b.receita - a.receita);
        const total = linhas.reduce((s, l) => s + l.receita, 0);
        let acumulado = 0;
        for (const l of linhas) {
            acumulado += l.receita;
            l.classeABC = acumulado <= total * 0.8 || acumulado - l.receita === 0 ? "A" : acumulado <= total * 0.95 ? "B" : "C";
            l.receita = this.arred(l.receita);
            l.custo = this.arred(l.custo);
            l.lucro = this.arred(l.receita - l.custo);
            l.margem = l.receita > 0 ? (l.lucro / l.receita) * 100 : 0;
        }
        return linhas;
    }
    lucroPorCategoria(vendas) {
        const mapa = new Map();
        for (const l of this.lucroPorProduto(vendas)) {
            const c = mapa.get(l.categoria) ?? { nome: l.categoria, receita: 0, lucro: 0, quantidade: 0 };
            c.receita += l.receita;
            c.lucro += l.lucro;
            c.quantidade += l.quantidade;
            mapa.set(l.categoria, c);
        }
        return [...mapa.values()].map(c => ({ nome: c.nome, valor: this.arred(c.lucro), quantidade: c.quantidade, margem: c.receita > 0 ? (c.lucro / c.receita) * 100 : 0 }))
            .sort((a, b) => b.valor - a.valor);
    }
    /** Produtos com saldo que não venderam nada no período: dinheiro parado na prateleira. */
    produtosSemGiro(vendas) {
        const vendidos = new Set(vendas.flatMap(v => v.getItens().map(i => i.getProduto().getCodigoBarras())));
        return this.sistema.listarProdutos()
            .filter(p => p.getQtdEstoque() > 0 && !vendidos.has(p.getCodigoBarras()))
            .map(produto => ({ produto, valorParado: this.arred(produto.getCustoProduto() * produto.getQtdEstoque()) }))
            .sort((a, b) => b.valorParado - a.valorParado);
    }
    /** Média de faturamento por dia da semana. */
    mediaPorDiaDaSemana(vendas) {
        const nomes = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
        const total = new Array(7).fill(0), dias = nomes.map(() => new Set());
        for (const v of vendas) {
            const d = RelatoriosGerenciais.converterDataHora(v.getDataHoraVenda());
            if (!d)
                continue;
            total[d.getDay()] += v.getValorTotal();
            dias[d.getDay()].add(d.toDateString());
        }
        return nomes.map((nome, i) => ({ nome, valor: dias[i].size ? this.arred(total[i] / dias[i].size) : 0, quantidade: dias[i].size }));
    }
    /** Soma dos salários base dos funcionários ativos (mensal). */
    folhaMensal() {
        return this.arred(this.sistema.listarFuncionarios().reduce((s, f) => s + f.getCargo().getSalarioBase(), 0));
    }
    comprasDoPeriodo(periodo) {
        return this.sistema.listarCompras().filter(c => this.noPeriodo(c.getDataCompra(), periodo));
    }
    /** Indicadores por funcionário (inclui desligados que aparecem no período). */
    desempenhoFuncionarios(periodo) {
        const vendas = this.vendasDoPeriodo(periodo);
        const sessoes = this.sistema.listarSessoesCaixa().filter(s => this.noPeriodo(s.getDataAbertura(), periodo));
        const compras = this.comprasDoPeriodo(periodo);
        const movs = this.sistema.listarMovimentacoesEstoque().filter(m => this.noPeriodo(m.getDataHoraMov(), periodo));
        return this.sistema.listarFuncionarios(true).map(f => {
            const id = f.getIdFuncionario();
            const minhas = vendas.filter(v => v.getOperadorVenda().getIdFuncionario() === id);
            const resumo = this.resumir(minhas);
            const meusTurnos = sessoes.filter(s => s.getFuncionario().getIdFuncionario() === id);
            const diferencas = meusTurnos.map(s => s.calcularDiferencaFechamento()).filter((d) => d !== undefined);
            const minhasCompras = compras.filter(c => c.getFuncionarioResponsavel().getIdFuncionario() === id);
            return {
                idFuncionario: id,
                nome: f.getNomeFuncionario(),
                cargo: f.getCargo().getNomeCargo(),
                ativo: f.estaAtivo(),
                salario: f.getCargo().getSalarioBase(),
                vendas: minhas.length,
                faturamento: resumo.faturamento,
                ticketMedio: resumo.ticketMedio,
                itensPorVenda: minhas.length ? resumo.itensVendidos / minhas.length : 0,
                lucroGerado: resumo.margemBruta,
                turnos: meusTurnos.length,
                mediaPorTurno: meusTurnos.length ? this.arred(resumo.faturamento / meusTurnos.length) : 0,
                diferencaCaixa: this.arred(diferencas.reduce((s, d) => s + d, 0)),
                turnosComDiferenca: diferencas.filter(d => Math.abs(d) >= 0.01).length,
                clientesIdentificados: minhas.length ? (minhas.filter(v => v.getCliente()).length / minhas.length) * 100 : 0,
                compras: minhasCompras.length,
                valorCompras: this.arred(minhasCompras.reduce((s, c) => s + c.getValorTotal(), 0)),
                movimentacoes: movs.filter(m => m.getFuncionarioResponsavel().getIdFuncionario() === id).length
            };
        }).filter(d => d.ativo || d.vendas > 0 || d.compras > 0 || d.turnos > 0);
    }
    arred(valor) {
        return Math.round(valor * 100) / 100;
    }
}


// --- ControladorInterface.js ---


/**
 * Camada de apresentação (Observer do GerenciadorSistema).
 * Cada perfil (gerente, caixa, estoquista) recebe um espaço de trabalho próprio:
 * cor, menu, página inicial e atalhos diferentes. As regras continuam nos serviços.
 */
class ControladorInterface {
    constructor(sistema, opcoes) {
        this.nomesModulos = { CAIXA: "Caixa", ESTOQUE: "Estoque", COMPRAS: "Compras", EQUIPE: "Equipe" };
        this.perfis = {
            DONO: {
                titulo: "Painel do Dono",
                subtitulo: "Resultados da loja",
                nav: { dashboard: "Visão do dono" },
                inicio: { titulo: "Visão do dono", subtitulo: "Resultados dos últimos 30 dias" }
            },
            GERENTE: {
                titulo: "Painel do Gerente",
                subtitulo: "Gerência da loja",
                nav: { dashboard: "Visão geral", pdv: "Frente de caixa", estoque: "Estoque", compras: "Compras" },
                inicio: { titulo: "Visão geral", subtitulo: "Como a loja está indo hoje" }
            },
            CAIXA: {
                titulo: "Painel do Operador de Caixa",
                subtitulo: "Frente de caixa",
                nav: { dashboard: "Meu turno", pdv: "Vender" },
                inicio: { titulo: "Meu turno", subtitulo: "Seu caixa, suas vendas de hoje" }
            },
            ESTOQUISTA: {
                titulo: "Painel do Estoquista",
                subtitulo: "Estoque e reposição",
                nav: { dashboard: "Tarefas do dia", estoque: "Estoque", compras: "Reposição" },
                inicio: { titulo: "Tarefas do dia", subtitulo: "O que precisa de atenção no estoque agora" }
            },
            COLABORADOR: {
                titulo: "Painel do Colaborador",
                subtitulo: "Acesso conforme o cargo",
                nav: { dashboard: "Início", pdv: "Frente de caixa", estoque: "Estoque", compras: "Compras" },
                inicio: { titulo: "Início", subtitulo: "Módulos liberados para o seu cargo" }
            }
        };
        this.titulosAbas = {
            pdv: { titulo: "Frente de caixa", subtitulo: "Bipe o código ou toque no produto para montar a venda" },
            estoque: { titulo: "Estoque", subtitulo: "Catálogo, saldos, validades e movimentações" },
            compras: { titulo: "Compras e reposição", subtitulo: "Sugestão automática, notas de compra e fornecedores" },
            lucro: { titulo: "Lucratividade", subtitulo: "Quanto cada produto e categoria realmente deixa de lucro" },
            desempenho: { titulo: "Desempenho da equipe", subtitulo: "Vendas, caixa e produtividade de cada funcionário" },
            relatorios: { titulo: "Relatórios", subtitulo: "Vendas, margem, formas de pagamento e fechamentos de caixa" },
            equipe: { titulo: "Equipe", subtitulo: "Funcionários, cargos, autorizações e rastreabilidade" }
        };
        this.carrinhoVenda = [];
        this.pagamentosVenda = [];
        this.itensNovaCompra = [];
        this.funcionarioRastreioId = 2;
        this.buscaProdutos = "";
        this.filtroProdutos = "todos";
        this.abaAtual = "dashboard";
        this.contextoCarrinho = null;
        this.vistaPdv = "vender";
        this.buscaPdv = "";
        this.categoriaPdv = null;
        this.formaSelecionada = 1;
        this.periodoRelatorio = "7d";
        this.mostrarTodasPendencias = false;
        this.custoCompraEditado = false;
        this.periodoDono = "30d";
        this.chaveSessaoLogin = "sistema_comercio_login_ativo_v1";
        this.idsDrawers = ["drawer-abrir-caixa", "drawer-fechamento", "drawer-cliente", "drawer-produto", "drawer-movimentacao",
            "drawer-categoria", "drawer-validade", "drawer-fornecedor", "drawer-funcionario", "drawer-cargo", "drawer-conta", "drawer-demissao"];
        // ==================== DONO ====================
        this.nomesPeriodo = { hoje: "hoje", "7d": "nos últimos 7 dias", "30d": "nos últimos 30 dias", tudo: "em todo o histórico" };
        this.diasPeriodo = { hoje: 1, "7d": 7, "30d": 30, tudo: 30 };
        this.sistema = sistema;
        this.relatorios = new RelatoriosGerenciais(sistema);
        this.exigirLoginInicial = !!opcoes?.exigirLoginInicial;
        this.sistema.adicionarObservador(this);
    }
    // ==================== UTILITÁRIOS DE DOM ====================
    escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[caractere]));
    }
    el(id) {
        return document.getElementById(id);
    }
    todos(seletor) {
        const lista = document.querySelectorAll?.(seletor);
        return lista ? Array.from(lista) : [];
    }
    alternarClasse(elemento, classe, ligado) {
        elemento?.classList?.toggle?.(classe, ligado);
    }
    definirEstilo(elemento, propriedade, valor) {
        if (elemento?.style)
            elemento.style[propriedade] = valor;
    }
    definirTexto(idElemento, texto) {
        const el = document.getElementById(idElemento);
        if (el)
            el.textContent = texto;
    }
    definirHTML(idElemento, html) {
        const el = document.getElementById(idElemento);
        if (el)
            el.innerHTML = html;
    }
    navegadorReal() {
        return typeof document !== "undefined" && typeof document.createElement === "function" && typeof document.addEventListener === "function";
    }
    formatarMoeda(valor) {
        return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }
    formatarPercentual(valor) {
        return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`;
    }
    formatarDataISO(iso) {
        if (!iso)
            return "";
        const [a, m, d] = iso.split("-");
        return a && m && d ? `${d}/${m}/${a}` : iso;
    }
    horaDe(dataHora) {
        return dataHora.split(" ")[1] ?? dataHora;
    }
    obterIniciais(nome) {
        const partes = nome.trim().split(/\s+/).filter(Boolean);
        if (partes.length === 0)
            return "--";
        if (partes.length === 1)
            return partes[0].slice(0, 2).toUpperCase();
        return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
    }
    exibirNotificacao(mensagem, tipo = "sucesso") {
        const aviso = this.sistema.getAvisoPersistencia();
        if (tipo === "sucesso" && aviso) {
            mensagem = "Atenção: os dados desta aba não estão salvos. " + aviso;
            tipo = "erro";
        }
        const container = document.getElementById("toast-container");
        if (!container)
            return;
        const toast = document.createElement("div");
        toast.className = `toast toast-${tipo}`;
        toast.textContent = mensagem;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4200);
    }
    // ==================== INICIALIZAÇÃO ====================
    inicializar() {
        if (typeof document === "undefined")
            return;
        if (this.exigirLoginInicial && !this.sessaoLoginNavegadorAtiva()) {
            this.sistema.encerrarSessaoUsuario();
        }
        this.configurarEventosLogin();
        this.configurarNavegacaoAbas();
        this.configurarEventosTopo();
        this.configurarEventosPDV();
        this.configurarEventosEstoque();
        this.configurarEventosCompras();
        this.configurarEventosEquipe();
        this.configurarEventosRelatorios();
        this.configurarEventosDono();
        this.configurarEventosGlobais();
        this.renderizarTudo();
    }
    sessaoLoginNavegadorAtiva() {
        try {
            return typeof globalThis !== "undefined" &&
                "sessionStorage" in globalThis &&
                globalThis.sessionStorage.getItem(this.chaveSessaoLogin) === "1";
        }
        catch {
            return false;
        }
    }
    definirSessaoLoginNavegador(ativa) {
        try {
            if (typeof globalThis !== "undefined" && "sessionStorage" in globalThis) {
                if (ativa)
                    globalThis.sessionStorage.setItem(this.chaveSessaoLogin, "1");
                else
                    globalThis.sessionStorage.removeItem(this.chaveSessaoLogin);
            }
        }
        catch {
            // Ambientes sem sessionStorage
        }
    }
    /** Eventos que só existem no navegador real: gavetas, atalhos de teclado, relógio. */
    configurarEventosGlobais() {
        if (!this.navegadorReal())
            return;
        document.addEventListener("click", evento => {
            const alvo = evento.target;
            const abrir = alvo.closest("[data-abrir-drawer]");
            if (abrir?.dataset.abrirDrawer) {
                this.abrirDrawer(abrir.dataset.abrirDrawer);
                return;
            }
            if (alvo.closest("[data-fechar-drawer]") || alvo.id === "drawer-fundo") {
                this.fecharDrawers();
                return;
            }
            const irAba = alvo.closest("[data-ir-aba]");
            if (irAba?.dataset.irAba) {
                this.irPara(irAba.dataset.irAba);
            }
            const acao = alvo.closest("[data-acao]");
            if (acao?.dataset.acao)
                this.executarAcaoRapida(acao.dataset.acao);
            const filtro = alvo.closest("[data-filtro-estoque]");
            if (filtro?.dataset.filtroEstoque) {
                this.filtroProdutos = filtro.dataset.filtroEstoque;
                const select = this.el("filtro-produtos");
                if (select)
                    select.value = this.filtroProdutos;
                this.mostrarSubaba("estoque", "catalogo");
                this.renderizarEstoque();
                this.irPara("estoque");
            }
            const vista = alvo.closest("[data-pdv-vista]");
            if (vista?.dataset.pdvVista) {
                this.vistaPdv = vista.dataset.pdvVista;
                this.renderizarVistasPdv();
            }
            const sub = alvo.closest(".subaba[data-sub]");
            if (sub) {
                const grupo = sub.closest("[data-grupo]")?.dataset.grupo;
                if (grupo && sub.dataset.sub)
                    this.mostrarSubaba(grupo, sub.dataset.sub);
            }
        });
        document.addEventListener("input", evento => {
            const input = evento.target;
            if (!input?.dataset?.documento)
                return;
            input.value = this.mascararDocumento(input.value, input.dataset.documento);
            this.validarDocumentoDigitado(input);
        });
        document.addEventListener("click", evento => {
            const botao = evento.target.closest("[data-gerar-doc]");
            const input = botao?.dataset.gerarDoc ? this.el(botao.dataset.gerarDoc) : null;
            if (!input)
                return;
            input.value = this.gerarDocumentoTeste(input.dataset.documento ?? "CPF");
            this.validarDocumentoDigitado(input);
        });
        document.addEventListener("keydown", evento => {
            const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(evento.target?.tagName ?? "");
            if (evento.key === "Escape") {
                this.fecharDrawers();
                this.fecharRecibo();
                return;
            }
            if (this.abaAtual !== "pdv" || !this.sistema.getFuncionarioLogado())
                return;
            if (evento.key === "F2") {
                evento.preventDefault();
                this.el("btn-finalizar-venda")?.click();
            }
            if (evento.key === "/" && !digitando) {
                evento.preventDefault();
                this.el("pdv-busca")?.focus();
            }
        });
        const relogio = () => {
            const agora = new Date();
            this.definirTexto("relogio", agora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) + ", " + agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
        };
        relogio();
        setInterval(relogio, 30000);
    }
    // ==================== CPF / CNPJ ====================
    formatarDocumento(valor) {
        const d = Documento.normalizar(valor);
        if (/^\d{14}$/.test(d))
            return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
        if (/^\d{11}$/.test(d))
            return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
        return valor;
    }
    /** Máscara progressiva enquanto a pessoa digita. */
    mascararDocumento(valor, tipo) {
        const d = valor.replace(/\D/g, "").slice(0, tipo === "CNPJ" ? 14 : 11);
        const grupos = tipo === "CNPJ" ? [[2, "."], [5, "."], [8, "/"], [12, "-"]] : [[3, "."], [6, "."], [9, "-"]];
        let saida = "";
        for (let i = 0; i < d.length; i++) {
            const sep = grupos.find(g => g[0] === i);
            if (sep)
                saida += sep[1];
            saida += d[i];
        }
        return saida;
    }
    validarDocumentoDigitado(input) {
        const tipo = input.dataset?.documento ?? "CPF";
        const dica = this.el(`${input.id}-dica`);
        const digitos = input.value.replace(/\D/g, "");
        const total = tipo === "CNPJ" ? 14 : 11;
        if (!dica)
            return;
        if (digitos.length === 0) {
            dica.textContent = "";
            dica.className = "dica-doc";
            return;
        }
        if (digitos.length < total) {
            dica.textContent = `${digitos.length} de ${total} dígitos`;
            dica.className = "dica-doc";
            return;
        }
        try {
            if (tipo === "CNPJ")
                Documento.validarCNPJ(digitos);
            else
                Documento.validarCPF(digitos);
            dica.textContent = `${tipo} válido`;
            dica.className = "dica-doc ok";
        }
        catch {
            dica.textContent = "Os dígitos verificadores não conferem. Confira o número ou use um de teste.";
            dica.className = "dica-doc erro";
        }
    }
    /** Gera um CPF ou CNPJ fictício com dígitos verificadores corretos (apenas para testes). */
    gerarDocumentoTeste(tipo) {
        const base = Array.from({ length: tipo === "CNPJ" ? 8 : 9 }, () => Math.floor(Math.random() * 10));
        if (tipo === "CNPJ")
            base.push(0, 0, 0, 1);
        if (base.every(n => n === base[0]))
            base[0] = (base[0] + 1) % 10;
        const digito = (numeros, pesos) => {
            const resto = numeros.reduce((s, n, i) => s + n * pesos[i], 0) % 11;
            return tipo === "CNPJ" ? (resto < 2 ? 0 : 11 - resto) : ((resto * 10) % 11) % 10;
        };
        if (tipo === "CNPJ") {
            const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
            base.push(digito(base, p1));
            base.push(digito(base, [6, ...p1]));
        }
        else {
            base.push(digito(base, [10, 9, 8, 7, 6, 5, 4, 3, 2].map(p => p)));
            base.push(digito(base, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]));
        }
        return this.formatarDocumento(base.join(""));
    }
    executarAcaoRapida(acao) {
        if (acao === "abrir-caixa") {
            this.irPara("pdv");
            this.abrirDrawer("drawer-abrir-caixa");
        }
        if (acao === "fechar-caixa") {
            this.irPara("pdv");
            this.abrirDrawer("drawer-fechamento");
        }
        if (acao === "ver-caixas") {
            this.vistaPdv = "caixas";
            this.renderizarVistasPdv();
            this.irPara("pdv");
        }
        if (acao === "todas-pendencias") {
            this.mostrarTodasPendencias = !this.mostrarTodasPendencias;
            this.renderizarDashboard();
        }
    }
    irPara(aba) {
        if (!this.podeAcessarAba(aba)) {
            this.exibirNotificacao("Você não tem autorização para acessar este módulo.", "erro");
            return;
        }
        this.abaAtual = aba;
        this.fecharDrawers();
        this.renderizarNavegacao();
        this.renderizarCabecalhoPagina();
        if (typeof window !== "undefined" && typeof window.scrollTo === "function")
            window.scrollTo({ top: 0 });
    }
    abrirDrawer(id) {
        for (const outro of this.idsDrawers) {
            const d = this.el(outro);
            if (d)
                d.hidden = outro !== id;
        }
        const fundo = this.el("drawer-fundo");
        if (fundo)
            fundo.hidden = false;
        const drawer = this.el(id);
        const primeiro = drawer?.querySelector?.("input:not([type=hidden]):not(:disabled), select:not(:disabled), textarea");
        if (this.navegadorReal())
            setTimeout(() => primeiro?.focus(), 30);
    }
    fecharDrawers() {
        for (const id of this.idsDrawers) {
            const d = this.el(id);
            if (d)
                d.hidden = true;
        }
        const fundo = this.el("drawer-fundo");
        if (fundo)
            fundo.hidden = true;
    }
    mostrarSubaba(grupo, sub) {
        for (const b of this.todos(`.subabas[data-grupo="${grupo}"] .subaba`))
            this.alternarClasse(b, "ativo", b.dataset.sub === sub);
        for (const p of this.todos(`.subpainel[data-grupo="${grupo}"]`))
            p.hidden = p.dataset.sub !== sub;
    }
    // ==================== LOGIN ====================
    fazerLogin(identificador, senha) {
        const erroEl = this.el("login-erro");
        try {
            const func = this.sistema.autenticarPorCredencial(identificador, senha);
            this.definirSessaoLoginNavegador(true);
            this.carrinhoVenda = [];
            this.pagamentosVenda = [];
            this.itensNovaCompra = [];
            this.abaAtual = "dashboard";
            this.vistaPdv = "vender";
            const inputSenha = this.el("login-senha");
            if (inputSenha)
                inputSenha.value = "";
            if (erroEl) {
                erroEl.hidden = true;
                erroEl.textContent = "";
            }
            this.renderizarTudo();
            this.exibirNotificacao(`Bem-vindo(a), ${func.getNomeFuncionario()}.`);
        }
        catch (e) {
            if (erroEl) {
                erroEl.textContent = e.message;
                erroEl.hidden = false;
            }
        }
    }
    configurarEventosLogin() {
        const formLogin = this.el("form-login");
        formLogin?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            const inputId = this.el("login-identificador");
            const inputSenha = this.el("login-senha");
            this.fazerLogin(inputId?.value ?? "", inputSenha?.value ?? "");
        });
        const btnToggleSenha = this.el("btn-toggle-senha-login");
        btnToggleSenha?.addEventListener("click", () => {
            const inputSenha = this.el("login-senha");
            if (!inputSenha)
                return;
            const mostrar = inputSenha.type === "password";
            inputSenha.type = mostrar ? "text" : "password";
            btnToggleSenha.textContent = mostrar ? "Ocultar" : "Mostrar";
        });
        this.el("btn-sair-sistema")?.addEventListener("click", () => this.sair());
    }
    sair() {
        this.carrinhoVenda = [];
        this.pagamentosVenda = [];
        this.itensNovaCompra = [];
        this.abaAtual = "dashboard";
        this.definirSessaoLoginNavegador(false);
        this.fecharDrawers();
        this.sistema.encerrarSessaoUsuario();
        this.renderizarTudo();
    }
    atualizar(_evento, _dados) {
        if (typeof document === "undefined")
            return;
        this.renderizarTudo();
    }
    // ==================== NAVEGAÇÃO ====================
    configurarNavegacaoAbas() {
        this.todos(".nav-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const alvo = btn.dataset.tab;
                if (!alvo)
                    return;
                if (!this.podeAcessarAba(alvo)) {
                    this.exibirNotificacao("Você não tem autorização para acessar esta aba.", "erro");
                    return;
                }
                this.abaAtual = alvo;
                this.renderizarNavegacao();
                this.renderizarCabecalhoPagina();
            });
        });
    }
    podeAcessarAba(aba) {
        const logado = this.sistema.getFuncionarioLogado();
        if (!logado)
            return false;
        if (aba === "dashboard")
            return true;
        if (aba === "relatorios")
            return logado.ehGerente();
        if (aba === "lucro" || aba === "desempenho")
            return logado.ehDono();
        // O dono acompanha resultados; a operação do dia a dia fica com a equipe.
        if (logado.ehDono() && (aba === "pdv" || aba === "estoque" || aba === "compras"))
            return false;
        const modulos = { pdv: ModuloSistema.CAIXA, estoque: ModuloSistema.ESTOQUE, compras: ModuloSistema.COMPRAS, equipe: ModuloSistema.EQUIPE };
        return !!modulos[aba] && logado.temAcessoModulo(modulos[aba]);
    }
    renderizarEstadoLogin() {
        const logado = this.sistema.getFuncionarioLogado();
        const telaLogin = this.el("tela-login");
        const appShell = this.el("app-shell");
        if (telaLogin)
            telaLogin.hidden = !!logado;
        if (appShell)
            appShell.hidden = !logado;
    }
    renderizarNavegacao() {
        if (!this.podeAcessarAba(this.abaAtual))
            this.abaAtual = "dashboard";
        this.todos(".nav-btn").forEach(btn => {
            const aba = btn.dataset.tab || "";
            btn.hidden = !this.podeAcessarAba(aba);
            btn.disabled = btn.hidden;
            btn.classList?.toggle("active", aba === this.abaAtual);
            btn.setAttribute?.("aria-current", aba === this.abaAtual ? "page" : "false");
        });
        this.todos(".tab-section").forEach(sec => {
            const aba = sec.id.replace("tab-", "");
            sec.hidden = !this.podeAcessarAba(aba);
            sec.classList?.toggle("active", !sec.hidden && aba === this.abaAtual);
        });
    }
    obterTipoPainel(func) {
        if (!func)
            return "COLABORADOR";
        if (func.ehDono())
            return "DONO";
        if (func.ehGerente())
            return "GERENTE";
        const podeCaixa = func.temAcessoModulo(ModuloSistema.CAIXA);
        const podeEstoque = func.temAcessoModulo(ModuloSistema.ESTOQUE);
        const podeCompras = func.temAcessoModulo(ModuloSistema.COMPRAS);
        if (podeCaixa && !podeEstoque && !podeCompras)
            return "CAIXA";
        if ((podeEstoque || podeCompras) && !podeCaixa)
            return "ESTOQUISTA";
        return "COLABORADOR";
    }
    renderizarCabecalhoPagina() {
        const logado = this.sistema.getFuncionarioLogado();
        if (!logado)
            return;
        const perfil = this.perfis[this.obterTipoPainel(logado)];
        const info = this.abaAtual === "dashboard" ? perfil.inicio : this.titulosAbas[this.abaAtual] ?? perfil.inicio;
        this.definirTexto("pagina-titulo", info.titulo);
        this.definirTexto("pagina-subtitulo", info.subtitulo);
    }
    configurarEventosTopo() {
        const selectOperador = this.el("select-operador-ativo");
        selectOperador?.addEventListener("change", () => {
            try {
                const id = Number(selectOperador.value);
                const anterior = this.sistema.getFuncionarioLogado()?.getIdFuncionario();
                const func = this.sistema.definirFuncionarioAtivo(id);
                if (anterior !== id) {
                    this.carrinhoVenda = [];
                    this.pagamentosVenda = [];
                    this.renderizarPDV();
                }
                this.exibirNotificacao(`Operador ativo alterado para: ${func.getNomeFuncionario()}`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("btn-resetar-dados")?.addEventListener("click", () => {
            if (!window.confirm("Restaurar a demonstração? Cadastros, vendas e compras salvos neste navegador serão substituídos e você voltará à tela de entrada."))
                return;
            const anteriores = [this.carrinhoVenda, this.pagamentosVenda, this.itensNovaCompra];
            this.carrinhoVenda = [];
            this.pagamentosVenda = [];
            this.itensNovaCompra = [];
            try {
                this.sistema.resetarDadosParaPadrao();
                this.sair();
                this.exibirNotificacao("Demonstração restaurada. Escolha um perfil para entrar.");
            }
            catch (e) {
                [this.carrinhoVenda, this.pagamentosVenda, this.itensNovaCompra] = anteriores;
                this.renderizarTudo();
                this.exibirNotificacao(e.message, "erro");
            }
        });
    }
    // ==================== PDV / CAIXA ====================
    adicionarAoCarrinho(codigoBarras, qtd) {
        const sessao = this.sistema.obterSessaoSelecionada();
        if (!sessao)
            throw new Error("Abra uma sessão antes de adicionar itens.");
        this.sistema.verificarAcessoCaixa(sessao.getIdSessao());
        if (!codigoBarras)
            throw new Error("Selecione um produto.");
        if (!(qtd > 0))
            throw new Error("Informe uma quantidade válida.");
        const produto = this.sistema.buscarProdutoPorCodigo(codigoBarras);
        if (!produto.estaAtivo())
            throw new Error("Produto removido do catálogo.");
        if (produto.estaVencido())
            throw new Error("Produto vencido. Não pode ser adicionado à venda.");
        const existente = this.carrinhoVenda.find((i) => i.codigoBarras === codigoBarras);
        const qtdTotal = (existente ? existente.qtdVenda : 0) + qtd;
        if (qtdTotal > produto.getQtdEstoque()) {
            throw new Error(`Estoque insuficiente para "${produto.getDescricaoProduto()}". Disponível: ${produto.getQtdEstoque()}.`);
        }
        if (existente)
            existente.qtdVenda = Number(qtdTotal.toFixed(3));
        else
            this.carrinhoVenda.push({ codigoBarras, qtdVenda: qtd });
        this.atualizarSugestaoValorPagamento();
        this.renderizarPDV();
    }
    configurarEventosPDV() {
        this.el("form-novo-caixa")?.addEventListener("submit", evento => {
            evento.preventDefault();
            try {
                const numero = this.el("novo-caixa-numero");
                const caixa = this.sistema.cadastrarCaixa(Number(numero.value));
                numero.value = "";
                this.exibirNotificacao(`Caixa #${caixa.getNumeroCaixa()} cadastrado e disponível para abertura.`);
            }
            catch (erro) {
                this.exibirNotificacao(erro.message, "erro");
            }
        });
        this.el("tbody-caixas")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-manutencao]");
            if (!botao)
                return;
            try {
                const entrar = botao.dataset.entrar === "1";
                const caixa = this.sistema.alterarManutencaoCaixa(Number(botao.dataset.manutencao), entrar);
                this.exibirNotificacao(entrar ? `Caixa #${caixa.getNumeroCaixa()} em manutenção. Ele não aparece para abertura até ser liberado.` : `Caixa #${caixa.getNumeroCaixa()} liberado e disponível para abertura.`);
            }
            catch (erro) {
                this.exibirNotificacao(erro.message, "erro");
            }
        });
        this.el("pdv-sessao-id")?.addEventListener("change", () => {
            const anteriores = [this.carrinhoVenda, this.pagamentosVenda];
            this.carrinhoVenda = [];
            this.pagamentosVenda = [];
            try {
                this.sistema.selecionarSessaoCaixa(Number(this.el("pdv-sessao-id").value));
                this.exibirNotificacao("Caixa da venda selecionado. Itens e pagamentos foram limpos para não lançar no caixa errado.");
            }
            catch (erro) {
                [this.carrinhoVenda, this.pagamentosVenda] = anteriores;
                this.exibirNotificacao(erro.message, "erro");
                this.renderizarPDV();
            }
        });
        this.el("form-abrir-sessao")?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const idCaixa = Number(this.el("sessao-caixa-id").value);
                const valorInicial = Number(this.el("sessao-valor-inicial").value);
                const operador = this.sistema.getFuncionarioLogado();
                if (!operador)
                    throw new Error("Entre no sistema para abrir um caixa.");
                const sessao = this.sistema.abrirSessaoCaixa(idCaixa, operador.getIdFuncionario(), valorInicial);
                this.fecharDrawers();
                this.vistaPdv = "vender";
                this.renderizarVistasPdv();
                this.exibirNotificacao(`Caixa #${sessao.getCaixa().getNumeroCaixa()} aberto (sessão #${sessao.getIdSessao()}). Boas vendas!`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("sessao-valor-conferido")?.addEventListener("input", () => this.atualizarPreviaFechamento());
        this.el("btn-fechar-sessao-atual")?.addEventListener("click", () => {
            try {
                const sessao = this.sistema.obterSessaoSelecionada();
                if (!sessao)
                    throw new Error("Não há sessão aberta no momento.");
                const inputConferido = this.el("sessao-valor-conferido");
                const valorConferido = inputConferido && inputConferido.value.trim() !== "" ? Number(inputConferido.value) : undefined;
                this.sistema.fecharSessaoCaixa(sessao.getIdSessao(), valorConferido);
                if (inputConferido)
                    inputConferido.value = "";
                this.fecharDrawers();
                this.vistaPdv = "caixas";
                this.renderizarVistasPdv();
                this.exibirNotificacao(`Sessão #${sessao.getIdSessao()} do Caixa #${sessao.getCaixa().getNumeroCaixa()} fechada.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("form-add-item-venda")?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const codigoBarras = this.el("venda-produto-codigo").value;
                const qtd = Number(this.el("venda-produto-qtd").value);
                this.adicionarAoCarrinho(codigoBarras, qtd);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        // Grade de produtos (toque) e busca por código/nome (leitor de código de barras envia Enter).
        this.el("pdv-produtos")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-add-produto]");
            if (!botao?.dataset.addProduto)
                return;
            try {
                this.adicionarAoCarrinho(botao.dataset.addProduto, 1);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("pdv-categorias")?.addEventListener("click", evento => {
            const chip = evento.target.closest?.("button[data-cat]");
            if (!chip)
                return;
            this.categoriaPdv = chip.dataset.cat ? Number(chip.dataset.cat) : null;
            this.renderizarProdutosPdv();
        });
        const busca = this.el("pdv-busca");
        busca?.addEventListener("input", () => { this.buscaPdv = busca.value; this.renderizarProdutosPdv(); });
        busca?.addEventListener("keydown", (evento) => {
            if (evento.key !== "Enter")
                return;
            evento.preventDefault();
            const termo = busca.value.trim();
            if (!termo)
                return;
            const exato = this.sistema.listarProdutos().find(p => p.getCodigoBarras() === termo);
            const candidatos = exato ? [exato] : this.produtosFiltradosPdv();
            if (candidatos.length !== 1) {
                this.exibirNotificacao(candidatos.length === 0 ? "Nenhum produto com esse código ou nome." : "Mais de um produto encontrado. Toque no produto certo.", "erro");
                return;
            }
            try {
                this.adicionarAoCarrinho(candidatos[0].getCodigoBarras(), 1);
                busca.value = "";
                this.buscaPdv = "";
                this.renderizarProdutosPdv();
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("tbody-carrinho-venda")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-cart]");
            if (!botao)
                return;
            const idx = Number(botao.dataset.idx);
            const item = this.carrinhoVenda[idx];
            if (!item)
                return;
            try {
                if (botao.dataset.cart === "mais")
                    this.adicionarAoCarrinho(item.codigoBarras, 1);
                else {
                    if (botao.dataset.cart === "menos" && item.qtdVenda > 1)
                        item.qtdVenda -= 1;
                    else
                        this.carrinhoVenda.splice(idx, 1);
                    this.atualizarSugestaoValorPagamento();
                    this.renderizarPDV();
                }
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("pdv-formas")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-forma]");
            if (!botao)
                return;
            this.formaSelecionada = Number(botao.dataset.forma);
            const select = this.el("venda-forma-pag");
            if (select)
                select.value = String(this.formaSelecionada);
            this.atualizarSugestaoValorPagamento();
            this.renderizarPDV();
            this.el("venda-valor-pag")?.focus();
        });
        this.el("pdv-notas-rapidas")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-valor]");
            if (!botao)
                return;
            this.lancarPagamento(this.formaSelecionada, Number(botao.dataset.valor));
        });
        this.el("form-add-pagamento-venda")?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            const idForma = Number(this.el("venda-forma-pag").value || this.formaSelecionada);
            const valorPago = Number(this.el("venda-valor-pag").value);
            this.lancarPagamento(idForma, valorPago);
        });
        this.el("tbody-pagamentos-venda")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-rem-pag]");
            if (!botao)
                return;
            this.pagamentosVenda.splice(Number(botao.dataset.remPag), 1);
            this.atualizarSugestaoValorPagamento();
            this.renderizarPDV();
        });
        this.el("btn-limpar-venda")?.addEventListener("click", () => {
            this.carrinhoVenda = [];
            this.pagamentosVenda = [];
            this.atualizarSugestaoValorPagamento();
            this.renderizarPDV();
        });
        this.el("btn-finalizar-venda")?.addEventListener("click", () => {
            try {
                const sessao = this.sistema.obterSessaoSelecionada();
                if (!sessao)
                    throw new Error("Abra uma sessão de caixa antes de finalizar a venda.");
                const selectCliente = this.el("venda-cliente-id");
                const idCliente = selectCliente?.value ? Number(selectCliente.value) : undefined;
                const venda = this.sistema.registrarVenda(sessao.getIdSessao(), this.carrinhoVenda, this.pagamentosVenda, idCliente);
                this.carrinhoVenda = [];
                this.pagamentosVenda = [];
                if (selectCliente)
                    selectCliente.value = "";
                this.renderizarTudo();
                this.mostrarRecibo(venda);
                this.exibirNotificacao(`Venda #${venda.getIdVenda()} finalizada no Caixa #${venda.getSessaoCaixa().getCaixa().getNumeroCaixa()} (sessão #${venda.getSessaoCaixa().getIdSessao()}). Total: ${this.formatarMoeda(venda.getValorTotal())}`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("btn-nova-venda")?.addEventListener("click", () => { this.fecharRecibo(); this.el("pdv-busca")?.focus(); });
        this.el("btn-imprimir-recibo")?.addEventListener("click", () => { if (typeof window.print === "function")
            window.print(); });
        const formNovoCliente = this.el("form-novo-cliente");
        formNovoCliente?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const nome = this.el("cli-nome").value;
                const cpf = this.el("cli-cpf").value;
                const tel = this.el("cli-telefone").value;
                const novo = this.sistema.cadastrarCliente(nome, tel, cpf);
                formNovoCliente.reset?.();
                this.definirTexto("cli-cpf-dica", "");
                const select = this.el("venda-cliente-id");
                if (select)
                    select.value = String(novo.getIdCliente());
                this.fecharDrawers();
                this.exibirNotificacao(`Cliente "${novo.getNomeCliente()}" cadastrado e vinculado à venda.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
    }
    lancarPagamento(idForma, valorPago) {
        try {
            const sessao = this.sistema.obterSessaoSelecionada();
            if (!sessao)
                throw new Error("Abra uma sessão antes de informar pagamentos.");
            this.sistema.verificarAcessoCaixa(sessao.getIdSessao());
            if (!(valorPago > 0))
                throw new Error("Informe um valor de pagamento maior que zero.");
            this.sistema.buscarFormaPagamentoPorId(idForma);
            this.pagamentosVenda.push({ idForma, valorPago: Number(valorPago.toFixed(2)) });
            this.atualizarSugestaoValorPagamento();
            this.renderizarPDV();
        }
        catch (e) {
            this.exibirNotificacao(e.message, "erro");
        }
    }
    calcularTotalCarrinho() {
        return this.carrinhoVenda.reduce((acc, item) => {
            const prod = this.sistema.buscarProdutoPorCodigo(item.codigoBarras);
            return Number((acc + prod.getPrecoVenda() * item.qtdVenda).toFixed(2));
        }, 0);
    }
    calcularTotalPagamentosCarrinho() {
        return this.pagamentosVenda.reduce((acc, p) => Number((acc + p.valorPago).toFixed(2)), 0);
    }
    atualizarSugestaoValorPagamento() {
        const inputValor = this.el("venda-valor-pag");
        if (!inputValor)
            return;
        const restante = Math.max(0, this.calcularTotalCarrinho() - this.calcularTotalPagamentosCarrinho());
        inputValor.value = restante > 0 ? restante.toFixed(2) : "";
    }
    mostrarRecibo(venda) {
        const modal = this.el("modal-recibo");
        const conteudo = this.el("recibo-conteudo");
        if (!modal || !conteudo)
            return;
        const sessao = venda.getSessaoCaixa();
        const itens = venda.getItens().map(i => `
            <div>${this.escaparHTML(i.getProduto().getDescricaoProduto())}</div>
            <div class="linha"><span>${i.getQtdVenda()} x ${this.formatarMoeda(i.getPrecoUnitario())}</span><span>${this.formatarMoeda(i.getSubtotal())}</span></div>`).join("");
        const pagamentos = venda.getPagamentos().map(p => `<div class="linha"><span>${this.escaparHTML(p.getFormaPagamento().getDescricao())}</span><span>${this.formatarMoeda(p.getValorPago())}</span></div>`).join("");
        conteudo.innerHTML = `
            <span class="ok-selo">Venda concluída</span>
            <h2 id="t-recibo">Mercadinho Vila Nova</h2>
            <p class="centro">Comprovante de venda nº ${venda.getIdVenda()}<br>${this.escaparHTML(venda.getDataHoraVenda())}</p>
            <p class="centro">Caixa ${sessao.getCaixa().getNumeroCaixa()}, operador(a) ${this.escaparHTML(venda.getOperadorVenda().getNomeFuncionario())}</p>
            ${venda.getCliente() ? `<p class="centro">Cliente: ${this.escaparHTML(venda.getCliente().getNomeCliente())}</p>` : ""}
            <hr>${itens}<hr>
            <div class="linha total"><span>TOTAL</span><span>${this.formatarMoeda(venda.getValorTotal())}</span></div>
            ${pagamentos}
            <div class="linha"><span>Troco</span><span>${this.formatarMoeda(venda.calcularTroco())}</span></div>
            <hr><p class="centro">Documento sem valor fiscal.<br>Obrigado pela preferência!<br>Sistema gôndola</p>`;
        modal.hidden = false;
        if (this.navegadorReal())
            setTimeout(() => this.el("btn-nova-venda")?.focus(), 30);
    }
    fecharRecibo() {
        const modal = this.el("modal-recibo");
        if (modal)
            modal.hidden = true;
    }
    atualizarPreviaFechamento() {
        const sessao = this.sistema.obterSessaoSelecionada();
        const input = this.el("sessao-valor-conferido");
        const alvo = this.el("fechamento-diferenca");
        if (!alvo)
            return;
        if (!sessao || !input || input.value.trim() === "") {
            alvo.textContent = "Sem contagem, o caixa fecha pelo valor esperado.";
            alvo.className = "diferenca";
            return;
        }
        const diferenca = Math.round((Number(input.value) - sessao.calcularSaldoEsperado()) * 100) / 100;
        alvo.className = `diferenca diferenca-valor ${diferenca > 0 ? "sobra" : diferenca < 0 ? "falta" : "zero"}`;
        alvo.textContent = diferenca === 0 ? "A gaveta confere com o esperado."
            : diferenca > 0 ? `Sobra de ${this.formatarMoeda(diferenca)} na gaveta.` : `Falta de ${this.formatarMoeda(-diferenca)} na gaveta.`;
    }
    produtosFiltradosPdv() {
        const normalizar = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
        const termo = normalizar(this.buscaPdv.trim());
        return this.sistema.listarProdutos().filter(p => (this.categoriaPdv === null || p.getCategoria().getIdCategoria() === this.categoriaPdv) &&
            (!termo || normalizar(`${p.getCodigoBarras()} ${p.getDescricaoProduto()}`).includes(termo)));
    }
    renderizarProdutosPdv() {
        const categorias = this.sistema.listarCategorias().filter(c => this.sistema.listarProdutos().some(p => p.getCategoria().getIdCategoria() === c.getIdCategoria()));
        this.definirHTML("pdv-categorias", `<button type="button" class="chip${this.categoriaPdv === null ? " ativo" : ""}" data-cat="">Todos</button>` +
            categorias.map(c => `<button type="button" class="chip${this.categoriaPdv === c.getIdCategoria() ? " ativo" : ""}" data-cat="${c.getIdCategoria()}">${this.escaparHTML(c.getNomeCategoria())}</button>`).join(""));
        const lista = this.produtosFiltradosPdv();
        this.definirHTML("pdv-produtos", lista.length === 0
            ? `<p class="dica">Nenhum produto encontrado para essa busca.</p>`
            : lista.map(p => {
                const noCarrinho = this.carrinhoVenda.find(i => i.codigoBarras === p.getCodigoBarras())?.qtdVenda ?? 0;
                const disponivel = p.getQtdEstoque() - noCarrinho;
                const vencido = p.estaVencido();
                const bloqueado = vencido || disponivel <= 0;
                const estoqueTxt = vencido ? "Vencido" : disponivel <= 0 ? "Sem estoque" : `${disponivel} em estoque`;
                const classeEstoque = bloqueado ? "bloq" : p.abaixoDoEstoqueMinimo() ? "baixo" : "";
                return `<button type="button" class="produto-tile${noCarrinho ? " no-carrinho" : ""}" data-add-produto="${this.escaparHTML(p.getCodigoBarras())}" ${bloqueado ? "disabled" : ""}>
                    <span><span class="produto-tile-nome">${this.escaparHTML(p.getDescricaoProduto())}</span><span class="produto-tile-cat">${this.escaparHTML(p.getCategoria().getNomeCategoria())}${noCarrinho ? `, ${noCarrinho} na venda` : ""}</span></span>
                    <span class="produto-tile-rodape"><span class="etiqueta">${this.formatarMoeda(p.getPrecoVenda())}</span><span class="produto-tile-estoque ${classeEstoque}">${estoqueTxt}</span></span>
                </button>`;
            }).join(""));
    }
    renderizarVistasPdv() {
        for (const b of this.todos("[data-pdv-vista]"))
            this.alternarClasse(b, "ativo", b.dataset?.pdvVista === this.vistaPdv);
        for (const v of this.todos(".pdv-vista"))
            v.hidden = v.dataset?.vista !== this.vistaPdv;
    }
    renderizarPDV() {
        const logado = this.sistema.getFuncionarioLogado();
        const sessaoAberta = this.sistema.obterSessaoSelecionada();
        const contexto = `${logado?.getIdFuncionario() ?? ""}:${sessaoAberta?.getIdSessao() ?? ""}`;
        if (this.contextoCarrinho !== null && contexto !== this.contextoCarrinho) {
            this.carrinhoVenda = [];
            this.pagamentosVenda = [];
        }
        this.contextoCarrinho = contexto;
        this.renderizarVistasPdv();
        const acessiveis = this.sistema.listarSessoesAcessiveis();
        const seletorSessao = this.el("pdv-sessao-id");
        if (seletorSessao) {
            seletorSessao.innerHTML = `<option value="">${acessiveis.length ? "Escolha o caixa" : "Nenhum caixa aberto"}</option>` + acessiveis.map(s => `<option value="${s.getIdSessao()}">Caixa ${s.getCaixa().getNumeroCaixa()} (sessão #${s.getIdSessao()}, ${this.escaparHTML(s.getFuncionario().getNomeFuncionario())})</option>`).join("");
            seletorSessao.value = sessaoAberta ? String(sessaoAberta.getIdSessao()) : "";
        }
        // Caixas da loja
        const sessoesAbertas = this.sistema.listarSessoesCaixa().filter(s => s.estaAberta());
        this.definirHTML("tbody-caixas", this.sistema.listarCaixas().map(c => {
            const sessao = sessoesAbertas.find(s => s.getCaixa().getIdCaixa() === c.getIdCaixa());
            const status = c.getStatusCaixa();
            const classe = status === StatusCaixa.OCUPADO ? "ocupado" : status === StatusCaixa.MANUTENCAO ? "manutencao" : "";
            const texto = status === StatusCaixa.OCUPADO ? "Em operação" : status === StatusCaixa.MANUTENCAO ? "Em manutenção" : "Livre";
            return `<div class="caixa-card ${classe}"><b>Caixa #${c.getNumeroCaixa()}</b><span class="selo ${status === StatusCaixa.OCUPADO ? "selo-ok" : "selo-neutro"}">${texto}</span>
                <small>${sessao ? `${this.escaparHTML(sessao.getFuncionario().getNomeFuncionario())}, desde ${this.escaparHTML(this.horaDe(sessao.getDataAbertura()))}` : status === StatusCaixa.LIVRE ? "Pronto para abrir" : "Não pode ser aberto"}</small>
                ${logado?.ehGerente() && status !== StatusCaixa.OCUPADO ? `<button type="button" class="btn-texto" data-manutencao="${c.getIdCaixa()}" data-entrar="${status === StatusCaixa.LIVRE ? "1" : "0"}">${status === StatusCaixa.LIVRE ? "Colocar em manutenção" : "Liberar para uso"}</button>` : ""}</div>`;
        }).join(""));
        const blocoNovoCaixa = this.el("bloco-novo-caixa");
        if (blocoNovoCaixa)
            blocoNovoCaixa.hidden = !logado?.ehGerente();
        this.todos("#form-novo-caixa input, #form-novo-caixa button").forEach(el => el.disabled = !logado?.podeOperarCaixa());
        let aviso = "";
        try {
            this.sistema.verificarAcessoCaixa(sessaoAberta?.getIdSessao());
        }
        catch (erro) {
            aviso = erro.message;
        }
        const painelAcesso = this.el("aviso-acesso-caixa");
        if (painelAcesso) {
            painelAcesso.hidden = !aviso;
            painelAcesso.textContent = aviso || "Selecione uma sessão aberta para a venda ou abra uma sessão em outro caixa disponível.";
        }
        for (const seletor of ["#form-abrir-sessao button", "#form-add-item-venda input", "#form-add-item-venda select", "#form-add-item-venda button", "#form-add-pagamento-venda input", "#form-add-pagamento-venda select", "#form-add-pagamento-venda button", "#form-novo-cliente input", "#form-novo-cliente button", "#btn-finalizar-venda"]) {
            this.todos(seletor).forEach(elemento => elemento.disabled = !!aviso || (!sessaoAberta && !seletor.startsWith("#form-abrir-sessao") && !seletor.startsWith("#form-novo-cliente")));
        }
        const fechar = this.el("btn-fechar-sessao-atual");
        if (fechar) {
            try {
                this.sistema.verificarAcessoCaixa(sessaoAberta?.getIdSessao(), true);
                fechar.disabled = !sessaoAberta;
            }
            catch {
                fechar.disabled = true;
            }
        }
        const abrirFechamento = this.el("btn-abrir-fechamento");
        if (abrirFechamento)
            abrirFechamento.disabled = !!fechar?.disabled;
        this.definirEstilo(this.el("painel-abrir-sessao"), "display", "block");
        this.definirEstilo(this.el("painel-sessao-ativa"), "display", sessaoAberta ? "block" : "none");
        const vazio = this.el("pdv-vazio");
        const operacao = this.el("pdv-operacao");
        if (vazio)
            vazio.hidden = !!sessaoAberta;
        if (operacao)
            operacao.hidden = !sessaoAberta;
        const vazioTitulo = vazio?.querySelector?.("h2");
        const vazioTexto = vazio?.querySelector?.("p");
        if (vazioTitulo && vazioTexto) {
            const outros = acessiveis.length > 0;
            vazioTitulo.textContent = outros ? "Escolha o caixa desta venda" : "Nenhum caixa aberto para você";
            vazioTexto.textContent = outros
                ? "Há caixas abertos que você pode operar. Escolha um no seletor acima ou abra outro caixa livre."
                : "Abra um caixa livre informando o fundo de troco da gaveta. Depois disso a tela de vendas aparece aqui.";
        }
        const selectCaixa = this.el("sessao-caixa-id");
        if (selectCaixa) {
            const anterior = selectCaixa.value;
            const caixasLivres = this.sistema.listarCaixas().filter((c) => c.getStatusCaixa() === StatusCaixa.LIVRE);
            selectCaixa.innerHTML = caixasLivres.length === 0
                ? `<option value="">Nenhum caixa livre</option>`
                : caixasLivres.map((c) => `<option value="${c.getIdCaixa()}">Caixa ${c.getNumeroCaixa()}</option>`).join("");
            if (anterior && caixasLivres.some(c => String(c.getIdCaixa()) === anterior))
                selectCaixa.value = anterior;
        }
        if (sessaoAberta) {
            this.definirTexto("info-sessao-atual", `Caixa ${sessaoAberta.getCaixa().getNumeroCaixa()}, sessão #${sessaoAberta.getIdSessao()}, ${sessaoAberta.getFuncionario().getNomeFuncionario()}`);
            this.definirTexto("info-sessao-abertura", sessaoAberta.getDataAbertura());
            this.definirTexto("info-sessao-inicial", this.formatarMoeda(sessaoAberta.getValorInicial()));
            this.definirTexto("info-sessao-vendas", this.formatarMoeda(sessaoAberta.calcularTotalVendas()));
            this.definirTexto("info-sessao-esperado", this.formatarMoeda(sessaoAberta.calcularSaldoEsperado()));
            this.definirTexto("info-sessao-consolidado", this.formatarMoeda(sessaoAberta.calcularSaldoConsolidado()));
            this.definirTexto("info-sessao-digital", this.formatarMoeda(sessaoAberta.calcularTotalDigital()));
            this.definirHTML("fechamento-formas", this.barrasHorizontais(this.relatorios.porFormaPagamento(sessaoAberta.getVendas()), l => this.formatarMoeda(l.valor), l => `${l.quantidade} pagamento(s)`));
            this.definirTexto("cupom-caixa", `Caixa ${sessaoAberta.getCaixa().getNumeroCaixa()}, sessão #${sessaoAberta.getIdSessao()}`);
            this.atualizarPreviaFechamento();
        }
        this.renderizarUltimoFechamento();
        this.renderizarSessoes();
        // Selects do PDV (o select oculto de produtos mantém o fluxo por formulário)
        const selectProdVenda = this.el("venda-produto-codigo");
        if (selectProdVenda) {
            const valorAtual = selectProdVenda.value;
            selectProdVenda.innerHTML = this.sistema.listarProdutos()
                .map((p) => `<option value="${this.escaparHTML(p.getCodigoBarras())}">${this.escaparHTML(p.getDescricaoProduto())} — ${this.formatarMoeda(p.getPrecoVenda())} (Est: ${p.getQtdEstoque()} ${this.escaparHTML(p.getUnidadeMedida())})</option>`)
                .join("");
            if (valorAtual)
                selectProdVenda.value = valorAtual;
        }
        this.renderizarProdutosPdv();
        const selectCliente = this.el("venda-cliente-id");
        if (selectCliente) {
            const valCli = selectCliente.value;
            selectCliente.innerHTML = `<option value="">Consumidor não identificado</option>` +
                this.sistema.listarClientes().map((c) => `<option value="${c.getIdCliente()}">${this.escaparHTML(c.getNomeCliente())}</option>`).join("");
            if (valCli)
                selectCliente.value = valCli;
        }
        const formas = this.sistema.listarFormasPagamento();
        if (!formas.some(f => f.getIdForma() === this.formaSelecionada) && formas[0])
            this.formaSelecionada = formas[0].getIdForma();
        const selectFormaPag = this.el("venda-forma-pag");
        if (selectFormaPag) {
            selectFormaPag.innerHTML = formas.map((f) => `<option value="${f.getIdForma()}">${this.escaparHTML(f.getDescricao())}</option>`).join("");
            selectFormaPag.value = String(this.formaSelecionada);
        }
        this.definirHTML("pdv-formas", formas.map(f => `<button type="button" class="forma${f.getIdForma() === this.formaSelecionada ? " ativo" : ""}" data-forma="${f.getIdForma()}" ${sessaoAberta && !aviso ? "" : "disabled"}>${this.escaparHTML(f.getDescricao())}</button>`).join(""));
        // Itens da venda (cupom)
        this.definirHTML("tbody-carrinho-venda", this.carrinhoVenda.length === 0
            ? `<p class="cupom-vazio">Nenhum produto na venda.<br>Bipe um código ou toque num produto.</p>`
            : this.carrinhoVenda.map((item, idx) => {
                const prod = this.sistema.buscarProdutoPorCodigo(item.codigoBarras);
                return `<div class="cupom-item">
                    <span class="cupom-item-nome">${this.escaparHTML(prod.getDescricaoProduto())}</span>
                    <span class="cupom-item-sub">${this.formatarMoeda(prod.getPrecoVenda() * item.qtdVenda)}</span>
                    <span class="cupom-item-linha">
                        <span class="qtd-ctrl"><button type="button" data-cart="menos" data-idx="${idx}" aria-label="Diminuir">−</button><span>${item.qtdVenda}</span><button type="button" data-cart="mais" data-idx="${idx}" aria-label="Aumentar">+</button></span>
                        <span>x ${this.formatarMoeda(prod.getPrecoVenda())}</span>
                        <button type="button" class="cupom-item-rem" data-cart="remover" data-idx="${idx}">Remover</button>
                    </span>
                </div>`;
            }).join(""));
        this.definirHTML("tbody-pagamentos-venda", this.pagamentosVenda.map((p, idx) => {
            const forma = this.sistema.buscarFormaPagamentoPorId(p.idForma);
            return `<div class="pagamento-item"><span>${this.escaparHTML(forma.getDescricao())}</span><span><b>${this.formatarMoeda(p.valorPago)}</b> <button type="button" class="btn-texto perigo" data-rem-pag="${idx}">remover</button></span></div>`;
        }).join(""));
        const totalVenda = this.calcularTotalCarrinho();
        const totalPago = this.calcularTotalPagamentosCarrinho();
        const dinheiro = this.pagamentosVenda.filter(p => this.sistema.buscarFormaPagamentoPorId(p.idForma).permiteTroco())
            .reduce((soma, p) => soma + Math.round(p.valorPago * 100), 0) / 100;
        const digital = Number((totalPago - dinheiro).toFixed(2));
        const troco = Math.min(dinheiro, Math.max(0, Number((totalPago - totalVenda).toFixed(2))));
        const falta = Math.max(0, Number((totalVenda - totalPago).toFixed(2)));
        const excedeDigital = Math.round(digital * 100) > Math.round(totalVenda * 100);
        this.definirTexto("resumo-venda-aviso", excedeDigital
            ? "PIX e cartões passaram do total. Ajuste antes de finalizar: troco só sai do dinheiro."
            : "Troco somente sobre o dinheiro recebido.");
        this.alternarClasse(this.el("resumo-venda-aviso"), "erro", excedeDigital);
        this.definirTexto("resumo-venda-total", this.formatarMoeda(totalVenda));
        this.definirTexto("resumo-venda-pago", this.formatarMoeda(totalPago));
        this.definirTexto("resumo-venda-troco", this.formatarMoeda(troco));
        this.definirTexto("resumo-venda-falta", this.formatarMoeda(falta));
        this.alternarClasse(this.el("resumo-venda-falta")?.parentElement, "falta", falta > 0);
        // Notas rápidas para pagamento em dinheiro
        const formaAtual = formas.find(f => f.getIdForma() === this.formaSelecionada);
        let notas = [];
        if (falta > 0 && sessaoAberta && !aviso) {
            notas.push(falta);
            if (formaAtual?.permiteTroco()) {
                for (const nota of [5, 10, 20, 50, 100, 200]) {
                    const valor = Math.ceil(falta / nota) * nota;
                    if (valor > falta && !notas.includes(valor))
                        notas.push(valor);
                }
            }
            notas = notas.slice(0, 5);
        }
        this.definirHTML("pdv-notas-rapidas", notas.map((v, i) => `<button type="button" data-valor="${v.toFixed(2)}">${i === 0 ? "Valor exato " : ""}${this.formatarMoeda(v)}</button>`).join(""));
        // Histórico de vendas
        const tbodyHistVendas = this.el("tbody-historico-vendas");
        if (tbodyHistVendas) {
            const vendas = this.sistema.listarVendas();
            this.definirTexto("historico-vendas-sub", `${vendas.length} venda(s), mais recentes primeiro.`);
            tbodyHistVendas.innerHTML = vendas.length === 0
                ? `<tr><td colspan="8" class="empty-msg">Nenhuma venda registrada ainda.</td></tr>`
                : vendas.slice(0, 150).map((v) => {
                    const itensStr = v.getItens().map((i) => `${i.getQtdVenda()}x ${this.escaparHTML(i.getProduto().getDescricaoProduto())}`).join(", ");
                    const pagsStr = v.getPagamentos().map((p) => `${this.escaparHTML(p.getFormaPagamento().getDescricao())}: ${this.formatarMoeda(p.getValorPago())}`).join(" + ");
                    return `<tr>
                        <td>#${v.getIdVenda()}</td>
                        <td>${this.escaparHTML(v.getDataHoraVenda())}</td>
                        <td>Caixa #${v.getSessaoCaixa().getCaixa().getNumeroCaixa()} (ID ${v.getSessaoCaixa().getCaixa().getIdCaixa()})</td>
                        <td>Sessão #${v.getSessaoCaixa().getIdSessao()}, ${this.escaparHTML(v.getOperadorVenda().getNomeFuncionario())}${v.getIdOperadorRegistrado() === undefined ? " (responsável da sessão, histórico legado)" : ""}<span class="sub">Aberta por ${this.escaparHTML(v.getSessaoCaixa().getFuncionario().getNomeFuncionario())}</span></td>
                        <td>${v.getCliente() ? this.escaparHTML(v.getCliente().getNomeCliente()) : "Não identificado"}</td>
                        <td>${itensStr}</td>
                        <td>${pagsStr}</td>
                        <td class="num"><strong>${this.formatarMoeda(v.getValorTotal())}</strong></td>
                    </tr>`;
                }).join("");
        }
    }
    renderizarUltimoFechamento() {
        const fechada = this.relatorios.fechamentos()[0]?.sessao;
        const painel = this.el("ultimo-fechamento");
        if (!painel)
            return;
        painel.hidden = !fechada;
        if (!fechada)
            return;
        const esperado = fechada.getEsperadoNoFechamento();
        const conferido = fechada.getValorConferido();
        const diferenca = fechada.calcularDiferencaFechamento();
        const responsavel = fechada.getIdResponsavelFechamento();
        const nomeResp = responsavel === undefined ? "não registrado (histórico legado)" : this.nomeFuncionario(responsavel);
        painel.innerHTML = esperado === undefined
            ? `<p><b>Sessão #${fechada.getIdSessao()}</b>: fechamento legado com valor registrado de ${this.formatarMoeda(fechada.getValorFinal() || 0)}. Não há conferência física no formato atual.</p>`
            : `<p><b>Caixa ${fechada.getCaixa().getNumeroCaixa()}, sessão #${fechada.getIdSessao()}</b><br><span class="dica">Fechado em ${this.escaparHTML(fechada.getDataFechamento() ?? "")} por ${this.escaparHTML(nomeResp)}</span></p>
               <dl class="lista-valores">
                 <div><dt>Esperado em dinheiro</dt><dd>${this.formatarMoeda(esperado)}</dd></div>
                 <div><dt>Contado na gaveta</dt><dd>${conferido === undefined ? "Não informado" : this.formatarMoeda(conferido)}</dd></div>
                 <div><dt>Diferença</dt><dd>${diferenca === undefined ? "Fechado pelo esperado" : this.textoDiferenca(diferenca)}</dd></div>
               </dl>`;
    }
    textoDiferenca(diferenca) {
        const classe = diferenca > 0 ? "sobra" : diferenca < 0 ? "falta" : "zero";
        const texto = diferenca === 0 ? "Sem diferença" : `${diferenca > 0 ? "Sobra" : "Falta"} de ${this.formatarMoeda(Math.abs(diferenca))}`;
        return `<span class="diferenca-valor ${classe}">${texto}</span>`;
    }
    nomeFuncionario(id) {
        try {
            return this.sistema.buscarFuncionarioPorId(id).getNomeFuncionario();
        }
        catch {
            return `funcionário #${id}`;
        }
    }
    renderizarSessoes() {
        const instante = (s) => RelatoriosGerenciais.converterDataHora(s.getDataAbertura())?.getTime() ?? 0;
        const sessoes = this.sistema.listarSessoesCaixa().sort((a, b) => instante(b) - instante(a) || b.getIdSessao() - a.getIdSessao());
        this.definirHTML("tbody-sessoes", sessoes.length === 0
            ? `<tr><td colspan="9" class="empty-msg">Nenhuma sessão registrada.</td></tr>`
            : sessoes.slice(0, 40).map(s => {
                const dif = s.calcularDiferencaFechamento();
                return `<tr>
                    <td>#${s.getIdSessao()}</td>
                    <td>Caixa ${s.getCaixa().getNumeroCaixa()}</td>
                    <td>${this.escaparHTML(s.getFuncionario().getNomeFuncionario())}</td>
                    <td>${this.escaparHTML(s.getDataAbertura())}</td>
                    <td>${s.estaAberta() ? `<span class="selo selo-ok">Aberta</span>` : this.escaparHTML(s.getDataFechamento() ?? "")}</td>
                    <td class="num">${this.formatarMoeda(s.calcularTotalVendas())}</td>
                    <td class="num">${s.estaAberta() ? this.formatarMoeda(s.calcularSaldoEsperado()) : s.getEsperadoNoFechamento() === undefined ? "—" : this.formatarMoeda(s.getEsperadoNoFechamento())}</td>
                    <td class="num">${s.getValorConferido() === undefined ? "—" : this.formatarMoeda(s.getValorConferido())}</td>
                    <td class="num">${dif === undefined ? "—" : this.textoDiferenca(dif)}</td>
                </tr>`;
            }).join(""));
    }
    // ==================== ESTOQUE ====================
    configurarEventosEstoque() {
        for (const id of ["tbody-alertas-estoque", "tbody-lista-produtos"]) {
            this.el(id)?.addEventListener("click", evento => {
                const alvo = evento.target;
                const remover = alvo.closest("button[data-remover-produto]");
                if (remover?.dataset.removerProduto) {
                    try {
                        this.sistema.verificarAcessoModulo(ModuloSistema.ESTOQUE);
                        if (!window.confirm("Remover este produto do catálogo? O estoque deve estar zerado; o histórico será preservado."))
                            return;
                        this.sistema.removerProduto(remover.dataset.removerProduto);
                        this.exibirNotificacao("Produto removido do catálogo. Histórico preservado.");
                    }
                    catch (erro) {
                        this.exibirNotificacao(erro.message, "erro");
                    }
                    return;
                }
                const repor = alvo.closest("button[data-repor]");
                if (repor?.dataset.repor) {
                    this.incluirSugestaoNaNota([repor.dataset.repor]);
                    return;
                }
                const botao = alvo.closest("button[data-validade-acao]");
                if (!botao?.dataset?.validadeAcao)
                    return;
                this.prepararAcaoValidade(botao.dataset.codigo, botao.dataset.validadeAcao);
            });
        }
        this.el("correcao-validade-produto")?.addEventListener("change", () => {
            this.atualizarValidadeAtual();
            this.el("correcao-validade-nova").value = "";
            this.el("correcao-validade-motivo").value = "";
        });
        this.el("form-corrigir-validade")?.addEventListener("submit", evento => {
            evento.preventDefault();
            try {
                const operador = this.sistema.getFuncionarioLogado();
                if (!operador)
                    throw new Error("Entre no sistema para registrar a correção.");
                const codigo = this.el("correcao-validade-produto").value;
                const data = this.el("correcao-validade-nova");
                const motivo = this.el("correcao-validade-motivo");
                this.sistema.corrigirValidadeProduto(codigo, data.value, motivo.value, operador.getIdFuncionario());
                data.value = "";
                motivo.value = "";
                this.fecharDrawers();
                this.mostrarSubaba("estoque", "correcoes");
                this.exibirNotificacao("Correção de validade registrada com responsável e motivo.");
            }
            catch (erro) {
                this.exibirNotificacao(erro.message, "erro");
            }
        });
        this.el("busca-produtos")?.addEventListener("input", evento => {
            this.buscaProdutos = evento.target.value;
            this.renderizarEstoque();
        });
        this.el("filtro-produtos")?.addEventListener("change", evento => {
            this.filtroProdutos = evento.target.value;
            this.renderizarEstoque();
        });
        const formCategoria = this.el("form-nova-categoria");
        formCategoria?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const nome = this.el("cat-nome").value;
                const cat = this.sistema.cadastrarCategoria(nome);
                formCategoria.reset?.();
                this.exibirNotificacao(`Categoria "${cat.getNomeCategoria()}" cadastrada.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        for (const id of ["prod-custo", "prod-preco"])
            this.el(id)?.addEventListener("input", () => this.atualizarMargemProduto());
        const formProduto = this.el("form-novo-produto");
        formProduto?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const valor = (id) => this.el(id).value;
                const idFornVal = valor("prod-fornecedor");
                const prod = this.sistema.cadastrarProduto(valor("prod-codigo"), valor("prod-descricao"), Number(valor("prod-preco")), Number(valor("prod-custo")), valor("prod-unidade"), Number(valor("prod-estoque")), Number(valor("prod-minimo")), Number(valor("prod-categoria")), valor("prod-validade") || undefined, idFornVal ? [Number(idFornVal)] : []);
                formProduto.reset?.();
                this.fecharDrawers();
                this.exibirNotificacao(`Produto "${prod.getDescricaoProduto()}" cadastrado.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        const formMov = this.el("form-movimentacao-estoque");
        formMov?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const codigo = this.el("mov-produto-codigo").value;
                const tipo = this.el("mov-tipo").value;
                const qtd = Number(this.el("mov-qtd").value);
                const operador = this.sistema.getFuncionarioLogado();
                if (!operador)
                    throw new Error("Entre no sistema para movimentar o estoque.");
                this.sistema.realizarAjusteEstoque(codigo, tipo, qtd, operador.getIdFuncionario());
                formMov.reset?.();
                this.fecharDrawers();
                this.exibirNotificacao(`Movimentação (${tipo}) registrada por ${operador.getNomeFuncionario()}.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
    }
    atualizarMargemProduto() {
        const custo = Number(this.el("prod-custo")?.value);
        const preco = Number(this.el("prod-preco")?.value);
        if (!(preco > 0) || !(custo >= 0)) {
            this.definirTexto("prod-margem", "");
            return;
        }
        const margem = preco - custo;
        this.definirTexto("prod-margem", `Margem de ${this.formatarPercentual((margem / preco) * 100)} sobre o preço (${this.formatarMoeda(margem)} por unidade).`);
    }
    botoesValidade(produto) {
        const codigo = this.escaparHTML(produto.getCodigoBarras());
        return `<button type="button" class="btn-texto" data-validade-acao="corrigir" data-codigo="${codigo}">Corrigir data</button>` +
            (produto.estaVencido() && produto.getQtdEstoque() > 0 ? ` <button type="button" class="btn btn-perigo btn-pequeno" data-validade-acao="baixa" data-codigo="${codigo}">Dar baixa</button>` : "");
    }
    atualizarValidadeAtual() {
        const select = this.el("correcao-validade-produto");
        if (!select?.value) {
            this.definirTexto("correcao-validade-atual", "Selecione um produto.");
            return;
        }
        const produto = this.sistema.buscarProdutoPorCodigo(select.value);
        this.definirTexto("correcao-validade-atual", `Validade atual: ${produto.getDataValidade() || "Não informada"}${produto.estaVencido() ? " — vencido: venda bloqueada." : ""}`);
    }
    prepararAcaoValidade(codigo, acao) {
        if (!this.podeAcessarAba("estoque")) {
            this.exibirNotificacao("Sem autorização para acessar Estoque.", "erro");
            return;
        }
        document.querySelector?.('.nav-btn[data-tab="estoque"]')?.click();
        if (acao === "baixa") {
            const produto = this.sistema.buscarProdutoPorCodigo(codigo);
            this.el("mov-produto-codigo").value = codigo;
            this.el("mov-tipo").value = TipoMovimentacao.SAIDA;
            const quantidade = this.el("mov-qtd");
            quantidade.value = String(produto.getQtdEstoque());
            this.abrirDrawer("drawer-movimentacao");
            quantidade.focus?.();
            this.exibirNotificacao("Confira a quantidade e clique em Registrar movimentação para confirmar a baixa.");
            return;
        }
        this.el("correcao-validade-produto").value = codigo;
        this.atualizarValidadeAtual();
        const data = this.el("correcao-validade-nova");
        data.value = "";
        this.el("correcao-validade-motivo").value = "";
        this.abrirDrawer("drawer-validade");
        data.focus?.();
    }
    seloValidade(p) {
        const dias = RelatoriosGerenciais.diasParaVencer(p);
        if (dias === undefined)
            return "";
        if (p.estaVencido())
            return `<span class="selo badge-danger">Vencido: ${this.escaparHTML(this.formatarDataISO(p.getDataValidade()))}</span>`;
        if (dias <= 7)
            return `<span class="selo selo-alerta">${dias === 0 ? "Vence hoje" : dias === 1 ? "Vence amanhã" : `Vence em ${dias} dias`}</span>`;
        return "";
    }
    renderizarEstoque() {
        const podeEstoque = this.sistema.getFuncionarioLogado()?.temAcessoModulo(ModuloSistema.ESTOQUE) ?? false;
        const valor = this.relatorios.valorEmEstoque();
        this.definirHTML("estoque-resumo", `
            <div><strong>${valor.produtos}</strong><span>produtos ativos</span></div>
            <div><strong>${valor.unidades.toLocaleString("pt-BR")}</strong><span>unidades</span></div>
            <div><strong>${this.formatarMoeda(valor.custo)}</strong><span>em estoque (custo)</span></div>
            <div><strong>${this.formatarMoeda(valor.venda)}</strong><span>se tudo for vendido</span></div>`);
        const selectCat = this.el("prod-categoria");
        if (selectCat)
            selectCat.innerHTML = this.sistema.listarCategorias().map((c) => `<option value="${c.getIdCategoria()}">${this.escaparHTML(c.getNomeCategoria())}</option>`).join("");
        this.definirHTML("lista-categorias", this.sistema.listarCategorias().map(c => `<span class="chip">${this.escaparHTML(c.getNomeCategoria())}</span>`).join(""));
        const selectForn = this.el("prod-fornecedor");
        if (selectForn) {
            selectForn.innerHTML = `<option value="">Sem fornecedor inicial</option>` +
                this.sistema.listarFornecedores().map((f) => `<option value="${f.getIdFornecedor()}">${this.escaparHTML(f.getRazaoSocial())}</option>`).join("");
        }
        const selectMovProd = this.el("mov-produto-codigo");
        if (selectMovProd) {
            const anterior = selectMovProd.value;
            selectMovProd.innerHTML = this.sistema.listarProdutos()
                .map((p) => `<option value="${this.escaparHTML(p.getCodigoBarras())}">${this.escaparHTML(p.getDescricaoProduto())} (saldo ${p.getQtdEstoque()} ${this.escaparHTML(p.getUnidadeMedida())})</option>`)
                .join("");
            if (anterior)
                selectMovProd.value = anterior;
        }
        const selectValidade = this.el("correcao-validade-produto");
        if (selectValidade) {
            const anterior = selectValidade.value;
            selectValidade.innerHTML = '<option value="">Selecione um produto</option>' + this.sistema.listarProdutos()
                .map(p => `<option value="${this.escaparHTML(p.getCodigoBarras())}">${this.escaparHTML(p.getDescricaoProduto())}</option>`).join("");
            selectValidade.value = anterior;
            this.atualizarValidadeAtual();
        }
        this.definirHTML("tbody-correcoes-validade", this.sistema.listarCorrecoesValidade().map(c => `<tr>
            <td>${this.escaparHTML(new Date(c.dataHora).toLocaleString("pt-BR"))}</td>
            <td>${this.escaparHTML(c.descricaoProduto)}<span class="sub">${this.escaparHTML(c.codigoBarras)}</span></td>
            <td>${this.escaparHTML(c.validadeAnterior || "Não informada")}</td><td>${this.escaparHTML(c.novaValidade)}</td>
            <td>${this.escaparHTML(c.motivo)}</td><td>${this.escaparHTML(c.nomeFuncionario)} (#${c.idFuncionario})</td>
            </tr>`).join("") || '<tr><td colspan="6" class="empty-msg">Nenhuma correção de validade registrada.</td></tr>');
        const tbodyProdutos = this.el("tbody-lista-produtos");
        if (tbodyProdutos) {
            const normalizar = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
            const termo = normalizar(this.buscaProdutos.trim());
            const todos = this.sistema.listarProdutos();
            const aVencer = new Set(this.relatorios.produtosAVencer(7).map(p => p.getCodigoBarras()));
            const filtrados = todos.filter(p => {
                const corresponde = normalizar(`${p.getCodigoBarras()} ${p.getDescricaoProduto()} ${p.getCategoria().getNomeCategoria()}`).includes(termo);
                return corresponde && (this.filtroProdutos === "todos" ||
                    (this.filtroProdutos === "baixo" && p.abaixoDoEstoqueMinimo()) ||
                    (this.filtroProdutos === "vencido" && p.estaVencido()) ||
                    (this.filtroProdutos === "avencer" && aVencer.has(p.getCodigoBarras())));
            });
            this.definirTexto("contador-produtos", `${filtrados.length} de ${todos.length} produtos`);
            tbodyProdutos.innerHTML = filtrados.map((p) => {
                const qtd = p.getQtdEstoque();
                const referencia = Math.max(p.getEstoqueMinimo() * 3, qtd, 1);
                const classe = qtd === 0 ? "zero" : p.abaixoDoEstoqueMinimo() ? "baixo" : "";
                const estoque = `<div class="medidor ${classe}"><b>${qtd}</b><span class="medidor-trilho"><span style="width:${Math.round((qtd / referencia) * 100)}%"></span></span></div><span class="sub">mínimo ${p.getEstoqueMinimo()} ${this.escaparHTML(p.getUnidadeMedida())}${p.abaixoDoEstoqueMinimo() ? ", repor" : ""}</span>`;
                const validadeStr = qtd === 0 ? "---" : p.getDataValidade()
                    ? (this.seloValidade(p) || this.escaparHTML(this.formatarDataISO(p.getDataValidade())))
                    : "Não perecível";
                const forns = p.getFornecedores().map((f) => f.getRazaoSocial() + (f.estaAtivo() ? "" : " (removido)")).join(", ") || "—";
                const margem = p.getPrecoVenda() > 0 ? ((p.getPrecoVenda() - p.getCustoProduto()) / p.getPrecoVenda()) * 100 : 0;
                return `<tr>
                    <td><strong>${this.escaparHTML(p.getDescricaoProduto())}</strong><span class="sub"><code>${this.escaparHTML(p.getCodigoBarras())}</code></span></td>
                    <td>${this.escaparHTML(p.getCategoria().getNomeCategoria())}</td>
                    <td class="num">${this.formatarMoeda(p.getCustoProduto())}</td>
                    <td class="num"><strong>${this.formatarMoeda(p.getPrecoVenda())}</strong></td>
                    <td class="num">${this.formatarPercentual(margem)}</td>
                    <td>${estoque}</td>
                    <td>${validadeStr}</td>
                    <td>${this.escaparHTML(forns)}</td>
                    <td class="acoes-col">${podeEstoque ? `${p.getDataValidade() ? this.botoesValidade(p) : ""}${qtd === 0 ? ` <button type="button" class="btn-texto perigo" data-remover-produto="${this.escaparHTML(p.getCodigoBarras())}">Remover</button>` : ""}` : ""}</td>
                </tr>`;
            }).join("") || '<tr><td colspan="9" class="empty-msg">Nenhum produto encontrado. Ajuste a busca ou o filtro.</td></tr>';
        }
        this.definirHTML("tbody-produtos-removidos", this.linhasRemocoes("PRODUTO"));
        const movs = this.sistema.listarMovimentacoesEstoque().slice(0, 60);
        this.definirHTML("tbody-ultimas-movimentacoes", movs.length === 0
            ? `<tr><td colspan="6" class="empty-msg">Nenhuma movimentação registrada.</td></tr>`
            : movs.map((m) => {
                const classe = m.getTipo() === TipoMovimentacao.ENTRADA ? "selo-ok" : m.getTipo() === TipoMovimentacao.SAIDA ? "selo-perigo" : "selo-info";
                const nomes = { ENTRADA: "Entrada", SAIDA: "Saída", AJUSTE: "Ajuste" };
                return `<tr>
                    <td>#${m.getIdMovimentacao()}</td>
                    <td>${this.escaparHTML(m.getDataHoraMov())}</td>
                    <td><span class="selo ${classe}">${nomes[m.getTipo()] ?? m.getTipo()}</span></td>
                    <td>${this.escaparHTML(m.getProduto().getDescricaoProduto())}</td>
                    <td class="num">${m.getQtdMovimentacao()} ${this.escaparHTML(m.getProduto().getUnidadeMedida())}</td>
                    <td>${this.escaparHTML(m.getFuncionarioResponsavel().getNomeFuncionario())}</td>
                </tr>`;
            }).join(""));
    }
    // ==================== COMPRAS ====================
    incluirSugestaoNaNota(codigos) {
        if (!this.podeAcessarAba("compras")) {
            this.exibirNotificacao("Sem autorização para registrar compras.", "erro");
            return;
        }
        let sugestoes = this.relatorios.sugestaoReposicao().filter(s => s.idFornecedor !== undefined);
        if (codigos)
            sugestoes = sugestoes.filter(s => codigos.includes(s.produto.getCodigoBarras()));
        if (sugestoes.length === 0) {
            this.exibirNotificacao("Nenhuma sugestão com fornecedor ativo para incluir.", "erro");
            return;
        }
        const selectForn = this.el("compra-fornecedor-id");
        const fornecedorNota = this.itensNovaCompra.length > 0 && selectForn?.value ? Number(selectForn.value) : sugestoes[0].idFornecedor;
        const doFornecedor = sugestoes.filter(s => s.idFornecedor === fornecedorNota);
        if (doFornecedor.length === 0) {
            this.exibirNotificacao("Esse item é de outro fornecedor. Conclua a nota atual ou limpe os itens antes.", "erro");
            return;
        }
        for (const s of doFornecedor) {
            const existente = this.itensNovaCompra.find(i => i.codigoBarras === s.produto.getCodigoBarras());
            if (existente)
                existente.qtdCompra = s.qtdSugerida;
            else
                this.itensNovaCompra.push({ codigoBarras: s.produto.getCodigoBarras(), qtdCompra: s.qtdSugerida, custoUnitario: s.custoUnitario });
        }
        if (selectForn)
            selectForn.value = String(fornecedorNota);
        const outros = sugestoes.length - doFornecedor.length;
        this.renderizarCompras();
        if (this.abaAtual !== "compras")
            this.irPara("compras");
        this.exibirNotificacao(`${doFornecedor.length} item(ns) de ${doFornecedor[0].nomeFornecedor} na nota.${outros > 0 ? ` ${outros} item(ns) de outros fornecedores ficam para outra nota.` : ""}`);
    }
    configurarEventosCompras() {
        this.el("tbody-lista-fornecedores")?.addEventListener("click", evento => {
            const botao = evento.target.closest("button[data-remover-fornecedor]");
            if (!botao)
                return;
            try {
                this.sistema.verificarAcessoModulo(ModuloSistema.COMPRAS);
                if (!window.confirm("Remover este fornecedor das novas operações? Compras anteriores e vínculos históricos serão preservados."))
                    return;
                this.sistema.removerFornecedor(Number(botao.dataset.removerFornecedor));
                this.exibirNotificacao("Fornecedor removido. Histórico preservado.");
            }
            catch (erro) {
                this.exibirNotificacao(erro.message, "erro");
            }
        });
        this.el("lista-sugestao-reposicao")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-sugestao]");
            if (botao?.dataset.sugestao)
                this.incluirSugestaoNaNota([botao.dataset.sugestao]);
        });
        this.el("btn-sugestao-todas")?.addEventListener("click", () => this.incluirSugestaoNaNota());
        this.el("compra-custo")?.addEventListener("input", () => { this.custoCompraEditado = true; });
        this.el("compra-produto-codigo")?.addEventListener("change", () => {
            this.custoCompraEditado = false;
            try {
                const produto = this.sistema.buscarProdutoPorCodigo(this.el("compra-produto-codigo").value);
                const custo = this.el("compra-custo");
                if (custo)
                    custo.value = produto.getCustoProduto().toFixed(2);
            }
            catch { /* nenhum produto selecionado */ }
        });
        const formFornecedor = this.el("form-novo-fornecedor");
        formFornecedor?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const valor = (id) => this.el(id).value;
                const telefones = valor("forn-telefones").split(",").map((t) => t.trim()).filter(Boolean);
                const forn = this.sistema.cadastrarFornecedor(valor("forn-cnpj"), valor("forn-razao"), valor("forn-email"), telefones);
                formFornecedor.reset?.();
                this.definirTexto("forn-cnpj-dica", "");
                this.fecharDrawers();
                this.exibirNotificacao(`Fornecedor "${forn.getRazaoSocial()}" cadastrado.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("form-add-item-compra")?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const codigoBarras = this.el("compra-produto-codigo").value;
                const qtdCompra = Number(this.el("compra-qtd").value);
                const custoUnitario = Number(this.el("compra-custo").value);
                if (!codigoBarras)
                    throw new Error("Selecione um produto.");
                if (qtdCompra <= 0 || custoUnitario < 0)
                    throw new Error("Quantidade e custo unitário devem ser válidos.");
                this.itensNovaCompra.push({ codigoBarras, qtdCompra, custoUnitario });
                this.custoCompraEditado = false;
                this.renderizarCompras();
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("tbody-itens-nova-compra")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-rem-compra]");
            if (!botao)
                return;
            this.itensNovaCompra.splice(Number(botao.dataset.remCompra), 1);
            this.renderizarCompras();
        });
        this.el("btn-finalizar-compra")?.addEventListener("click", () => {
            try {
                const idFornecedor = Number(this.el("compra-fornecedor-id").value);
                const operador = this.sistema.getFuncionarioLogado();
                if (!operador)
                    throw new Error("Entre no sistema para registrar a compra.");
                const compra = this.sistema.registrarCompra(idFornecedor, operador.getIdFuncionario(), this.itensNovaCompra);
                this.itensNovaCompra = [];
                this.renderizarTudo();
                this.exibirNotificacao(`Compra #${compra.getIdCompra()} registrada. Estoque abastecido.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
    }
    renderizarCompras() {
        const sugestoes = this.relatorios.sugestaoReposicao();
        this.definirHTML("lista-sugestao-reposicao", sugestoes.length === 0
            ? `<p class="dica">Nada abaixo do mínimo. O estoque está em dia.</p>`
            : sugestoes.map(s => `<div class="sugestao-item">
                <div><b>${this.escaparHTML(s.produto.getDescricaoProduto())}</b><small>Saldo ${s.produto.getQtdEstoque()} de mínimo ${s.produto.getEstoqueMinimo()}, ${this.escaparHTML(s.nomeFornecedor)}</small></div>
                <div class="sugestao-qtd"><strong>+${s.qtdSugerida} un.</strong><small>${this.formatarMoeda(s.qtdSugerida * s.custoUnitario)}</small></div>
                <button type="button" class="btn btn-secundario btn-pequeno" data-sugestao="${this.escaparHTML(s.produto.getCodigoBarras())}" ${s.idFornecedor === undefined ? "disabled" : ""}>Incluir</button>
            </div>`).join(""));
        const btnTodas = this.el("btn-sugestao-todas");
        if (btnTodas)
            btnTodas.disabled = sugestoes.length === 0;
        const selectFornCompra = this.el("compra-fornecedor-id");
        if (selectFornCompra) {
            const val = selectFornCompra.value;
            selectFornCompra.innerHTML = this.sistema.listarFornecedores()
                .map((f) => `<option value="${f.getIdFornecedor()}">${this.escaparHTML(f.getRazaoSocial())} (${this.escaparHTML(this.formatarDocumento(f.getCnpj()))})</option>`).join("");
            if (val)
                selectFornCompra.value = val;
        }
        const selectProdCompra = this.el("compra-produto-codigo");
        if (selectProdCompra) {
            const val = selectProdCompra.value;
            selectProdCompra.innerHTML = this.sistema.listarProdutos()
                .map((p) => `<option value="${this.escaparHTML(p.getCodigoBarras())}">${this.escaparHTML(p.getDescricaoProduto())} (custo atual ${this.formatarMoeda(p.getCustoProduto())})</option>`).join("");
            if (val)
                selectProdCompra.value = val;
            const custo = this.el("compra-custo");
            if (custo && !this.custoCompraEditado && selectProdCompra.value) {
                try {
                    custo.value = this.sistema.buscarProdutoPorCodigo(selectProdCompra.value).getCustoProduto().toFixed(2);
                }
                catch { /* sem produto */ }
            }
        }
        this.definirHTML("tbody-itens-nova-compra", this.itensNovaCompra.length === 0
            ? `<tr><td colspan="5" class="empty-msg">Inclua produtos na nota ou use a reposição sugerida.</td></tr>`
            : this.itensNovaCompra.map((item, idx) => {
                const prod = this.sistema.buscarProdutoPorCodigo(item.codigoBarras);
                return `<tr>
                    <td>${this.escaparHTML(prod.getDescricaoProduto())}</td>
                    <td class="num">${item.qtdCompra} ${this.escaparHTML(prod.getUnidadeMedida())}</td>
                    <td class="num">${this.formatarMoeda(item.custoUnitario)}</td>
                    <td class="num"><strong>${this.formatarMoeda(item.qtdCompra * item.custoUnitario)}</strong></td>
                    <td class="acoes-col"><button type="button" class="btn-texto perigo" data-rem-compra="${idx}">Remover</button></td>
                </tr>`;
            }).join(""));
        this.definirTexto("resumo-compra-total", this.formatarMoeda(this.itensNovaCompra.reduce((acc, i) => acc + i.qtdCompra * i.custoUnitario, 0)));
        this.definirHTML("tbody-lista-fornecedores", this.sistema.listarFornecedores().map((f) => `<tr>
            <td><strong>${this.escaparHTML(f.getRazaoSocial())}</strong><span class="sub">#${f.getIdFornecedor()}, ${this.escaparHTML(this.formatarDocumento(f.getCnpj()))}</span></td>
            <td>${this.escaparHTML(f.getEmail())}<span class="sub">${this.escaparHTML(f.getTelefones().join(" / ")) || "Sem telefone"}</span></td>
            <td class="acoes-col"><button type="button" class="btn-texto perigo" data-remover-fornecedor="${f.getIdFornecedor()}">Remover</button></td>
        </tr>`).join(""));
        const compras = this.sistema.listarCompras();
        this.definirHTML("tbody-historico-compras", compras.length === 0
            ? `<tr><td colspan="6" class="empty-msg">Nenhuma compra registrada.</td></tr>`
            : compras.map((c) => `<tr>
                <td>#${c.getIdCompra()}</td>
                <td>${this.escaparHTML(c.getDataCompra())}</td>
                <td>${this.escaparHTML(c.getFornecedor().getRazaoSocial())}</td>
                <td>${this.escaparHTML(c.getFuncionarioResponsavel().getNomeFuncionario())}</td>
                <td>${c.getItens().map((i) => `${i.getQtdCompra()}x ${this.escaparHTML(i.getProduto().getDescricaoProduto())} (${this.formatarMoeda(i.getCustoUnitario())})`).join(", ")}</td>
                <td class="num"><strong>${this.formatarMoeda(c.getValorTotal())}</strong></td>
            </tr>`).join(""));
        this.definirHTML("tbody-fornecedores-removidos", this.linhasRemocoes("FORNECEDOR"));
    }
    linhasRemocoes(tipo) {
        return this.sistema.listarRemocoes().filter(r => r.tipo === tipo).map(r => `<tr><td>${this.escaparHTML(r.descricao)} (${this.escaparHTML(r.referencia)})</td><td>${this.escaparHTML(new Date(r.dataHora).toLocaleString("pt-BR"))}</td><td>${this.escaparHTML(r.nomeFuncionario)} (#${r.idFuncionario})</td></tr>`).join("") || '<tr><td colspan="3" class="empty-msg">Nenhuma remoção registrada.</td></tr>';
    }
    // ==================== GRÁFICOS ====================
    graficoBarras(pontos, opcoes = {}) {
        const largura = opcoes.largura ?? 640, altura = 210, base = 180, topo = 22, margem = 18;
        const max = Math.max(...pontos.map(p => p.valor), 1);
        const passo = (largura - margem * 2) / Math.max(pontos.length, 1);
        const larguraBarra = Math.max(4, Math.min(46, passo * 0.62));
        const barras = pontos.map((p, i) => {
            const h = Math.max(p.valor > 0 ? 2 : 0, ((base - topo) * p.valor) / max);
            const x = margem + i * passo + (passo - larguraBarra) / 2;
            const destaque = opcoes.destacarUltimo ? i === pontos.length - 1 : true;
            const mostrarRotulo = !opcoes.rotuloACada || i % opcoes.rotuloACada === 0 || i === pontos.length - 1;
            const valorCurto = p.valor >= 1000 ? `${(p.valor / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil` : Math.round(p.valor).toLocaleString("pt-BR");
            return `<g><title>${this.escaparHTML(p.rotulo)}: ${this.formatarMoeda(p.valor)} em ${p.quantidade} venda(s)</title>
                <rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${larguraBarra.toFixed(1)}" height="${h.toFixed(1)}" rx="3" style="fill:var(--acc);opacity:${opcoes.comLucro ? 0.3 : destaque ? 1 : 0.38}"></rect>
                ${opcoes.comLucro && (p.lucro ?? 0) > 0 ? `<rect x="${x.toFixed(1)}" y="${(base - ((base - topo) * (p.lucro ?? 0)) / max).toFixed(1)}" width="${larguraBarra.toFixed(1)}" height="${(((base - topo) * (p.lucro ?? 0)) / max).toFixed(1)}" rx="3" style="fill:var(--acc)"><title>Lucro bruto: ${this.formatarMoeda(p.lucro ?? 0)}</title></rect>` : ""}
                ${opcoes.mostrarValores !== false && p.valor > 0 ? `<text class="val" x="${(x + larguraBarra / 2).toFixed(1)}" y="${(base - h - 6).toFixed(1)}" text-anchor="middle">${valorCurto}</text>` : ""}
                ${mostrarRotulo ? `<text class="${destaque && opcoes.destacarUltimo ? "hoje-rot" : ""}" x="${(x + larguraBarra / 2).toFixed(1)}" y="${base + 20}" text-anchor="middle">${this.escaparHTML(p.rotulo)}</text>` : ""}</g>`;
        }).join("");
        return `<svg class="grafico-barras" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Gráfico de barras"><line x1="0" x2="${largura}" y1="${base}" y2="${base}" style="stroke:var(--linha-2);stroke-width:1"></line>${barras}</svg>`;
    }
    barrasHorizontais(linhas, valor, detalhe) {
        const max = Math.max(...linhas.map(l => l.valor), 0);
        if (linhas.length === 0 || max === 0)
            return `<p class="dica">Sem dados no período.</p>`;
        return `<div class="barras-h">${linhas.map(l => `<div class="barra-h-linha">
            <span class="barra-h-nome" title="${this.escaparHTML(l.nome)}">${this.escaparHTML(l.nome)}</span>
            <span class="barra-h-trilho"><span style="width:${Math.round((l.valor / max) * 100)}%"></span></span>
            <span class="barra-h-valor">${valor(l)}${detalhe ? `<small>${detalhe(l)}</small>` : ""}</span>
        </div>`).join("")}</div>`;
    }
    variacao(atual, anterior) {
        if (anterior <= 0)
            return atual > 0 ? "" : "";
        const pct = ((atual - anterior) / anterior) * 100;
        return `<span class="variacao ${pct >= 0 ? "sobe" : "desce"}">${pct >= 0 ? "+" : "−"}${this.formatarPercentual(Math.abs(pct))}</span>`;
    }
    // ==================== RENDERIZAÇÃO GERAL ====================
    renderizarTudo() {
        this.renderizarEstadoLogin();
        const atualizacao = this.el("login-atualizacao");
        if (atualizacao)
            atualizacao.hidden = !this.sistema.foiDemoAtualizada?.();
        this.renderizarNavegacao();
        const aviso = this.el("aviso-persistencia");
        if (aviso) {
            aviso.textContent = this.sistema.getAvisoPersistencia() || "";
            aviso.hidden = !this.sistema.getAvisoPersistencia();
        }
        this.renderizarTopo();
        this.renderizarCabecalhoPagina();
        this.renderizarDashboard();
        this.renderizarPDV();
        this.renderizarEstoque();
        this.renderizarCompras();
        this.renderizarRelatorios();
        this.renderizarDono();
        this.renderizarEquipe();
        this.renderizarConta();
        this.renderizarPermissoesModulos();
    }
    renderizarPermissoesModulos() {
        const formularios = {
            ESTOQUE: ["form-nova-categoria", "form-novo-produto", "form-movimentacao-estoque", "form-corrigir-validade"],
            COMPRAS: ["form-novo-fornecedor", "form-add-item-compra"],
            EQUIPE: ["form-novo-cargo", "form-novo-funcionario"]
        };
        for (const modulo of [ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS, ModuloSistema.EQUIPE]) {
            const permitido = this.sistema.getFuncionarioLogado()?.temAcessoModulo(modulo) ?? false;
            const aviso = this.el(`aviso-acesso-${modulo.toLowerCase()}`);
            if (aviso) {
                aviso.hidden = permitido;
                aviso.textContent = `Sem autorização para operar ${this.nomesModulos[modulo]}. Peça liberação à gerência (Equipe, autorizações individuais). As consultas continuam disponíveis.`;
            }
            for (const id of formularios[modulo]) {
                this.todos(`#${id} input, #${id} select, #${id} textarea, #${id} button`).forEach(elemento => elemento.disabled = !permitido);
            }
            if (modulo === ModuloSistema.COMPRAS) {
                const finalizar = this.el("btn-finalizar-compra");
                if (finalizar)
                    finalizar.disabled = !permitido;
            }
        }
    }
    renderizarTopo() {
        const selectOperador = this.el("select-operador-ativo");
        const funcionarios = this.sistema.listarFuncionarios();
        const logado = this.sistema.getFuncionarioLogado();
        if (selectOperador) {
            selectOperador.innerHTML = funcionarios.map((f) => `<option value="${f.getIdFuncionario()}" ${logado?.getIdFuncionario() === f.getIdFuncionario() ? "selected" : ""}>${this.escaparHTML(f.getNomeFuncionario())} (ID #${f.getIdFuncionario()})</option>`).join("");
        }
        if (!logado)
            return;
        const tipo = this.obterTipoPainel(logado);
        const perfil = this.perfis[tipo];
        const shell = this.el("app-shell");
        if (shell?.dataset)
            shell.dataset.perfil = tipo;
        this.definirTexto("titulo-painel-topo", perfil.titulo);
        this.definirTexto("subtitulo-painel-topo", perfil.subtitulo);
        for (const aba of ["dashboard", "pdv", "estoque", "compras"]) {
            const rotulo = perfil.nav[aba];
            if (rotulo)
                this.definirTexto(`nav-label-${aba}`, rotulo);
        }
        this.definirTexto("nome-operador-logado", logado.getNomeFuncionario());
        this.definirTexto("avatar-operador", this.obterIniciais(logado.getNomeFuncionario()));
        this.definirTexto("badge-cargo-operador", logado.getCargo().getNomeCargo());
        // Situação do caixa no topo, para quem opera caixa
        const chip = this.el("topo-contexto");
        if (chip) {
            const sessao = this.sistema.obterSessaoSelecionada();
            const mostrar = logado.podeOperarCaixa() && tipo !== "GERENTE" && tipo !== "DONO";
            chip.hidden = !mostrar;
            if (mostrar) {
                chip.textContent = sessao ? `Caixa ${sessao.getCaixa().getNumeroCaixa()} aberto` : "Caixa fechado";
                this.alternarClasse(chip, "off", !sessao);
            }
        }
        const cntAlertas = this.el("nav-cnt-alertas");
        if (cntAlertas) {
            const total = this.sistema.listarProdutos().filter((p) => p.abaixoDoEstoqueMinimo() || (p.getQtdEstoque() > 0 && p.estaVencido())).length;
            cntAlertas.textContent = String(total);
            cntAlertas.hidden = total === 0;
            this.alternarClasse(cntAlertas, "crit", this.sistema.listarProdutosVencidos().length > 0);
        }
    }
    renderizarConta() {
        const logado = this.sistema.getFuncionarioLogado();
        const resumoPerms = this.sistema.obterResumoPermissoes(logado);
        if (logado) {
            this.definirHTML("conta-cabecalho", `<span class="avatar">${this.escaparHTML(this.obterIniciais(logado.getNomeFuncionario()))}</span>
                <div><b>${this.escaparHTML(logado.getNomeFuncionario())}</b><small>${this.escaparHTML(logado.getCargo().getNomeCargo())}, desde ${this.escaparHTML(this.formatarDataISO(logado.getDataAdmissao()))}</small></div>`);
        }
        const qtdLiberados = resumoPerms.filter((p) => p.permitido).length;
        this.definirTexto("perm-resumo-texto", logado?.ehDono()
            ? "Como dono, você tem autoridade sobre todos os módulos, inclusive para nomear e demitir gerentes. Seu painel mostra resultados; a operação do dia a dia fica com a equipe."
            : logado?.ehGerente()
                ? "Como gerente, você acessa os quatro módulos e é quem concede liberações individuais."
                : `${qtdLiberados} de 4 módulos liberados para você.`);
        const origens = { Gerente: logado?.ehDono() ? "Acesso total (dono)" : "Acesso total (gerente)", Cargo: "Liberado pelo cargo", Individual: "Liberação individual" };
        this.definirHTML("painel-permissoes-usuario", resumoPerms.map((p) => `<div class="perm-card ${p.permitido ? "permitido" : "bloqueado"}">
            <h4>${this.escaparHTML(p.nome)}</h4>
            ${p.permitido ? `<span class="selo selo-ok">${this.escaparHTML(origens[p.origem] ?? p.origem)}</span>` : `<span class="selo selo-neutro">Sem acesso</span>`}
            <p>${this.escaparHTML(p.descricaoAcoes)}</p>
        </div>`).join(""));
    }
    // ==================== PÁGINA INICIAL POR PERFIL ====================
    linhaVenda(v) {
        const formas = v.getPagamentos().map(p => p.getFormaPagamento().getDescricao()).join(" + ");
        return `<div class="lista-status-item"><div><b>Venda #${v.getIdVenda()}</b><small>${this.escaparHTML(this.horaDe(v.getDataHoraVenda()))}, ${v.getItens().length} item(ns), ${this.escaparHTML(formas)}</small></div><span class="direita">${this.formatarMoeda(v.getValorTotal())}</span></div>`;
    }
    renderizarDashboard() {
        const logado = this.sistema.getFuncionarioLogado();
        const tipo = this.obterTipoPainel(logado);
        const abaixoMin = this.sistema.listarProdutosAbaixoDoMinimo();
        const vencidos = this.sistema.listarProdutosVencidos();
        const aVencer = this.relatorios.produtosAVencer(7);
        const painel = this.el("painel-exclusivo-cargo");
        if (painel && logado) {
            if (tipo === "DONO")
                painel.innerHTML = this.htmlInicioDono();
            else if (tipo === "GERENTE")
                painel.innerHTML = this.htmlInicioGerente(vencidos.length, abaixoMin.length, aVencer.length);
            else if (tipo === "CAIXA")
                painel.innerHTML = this.htmlInicioCaixa(logado);
            else if (tipo === "ESTOQUISTA")
                painel.innerHTML = this.htmlInicioEstoquista(vencidos.length, abaixoMin.length, aVencer.length);
            else
                painel.innerHTML = this.htmlInicioColaborador(logado);
        }
        else if (painel) {
            painel.innerHTML = "";
        }
        const podeVerEstoque = !logado || (!logado.ehDono() && (logado.ehGerente() || logado.temAcessoModulo(ModuloSistema.ESTOQUE)));
        const cardAlertas = this.el("card-dashboard-alertas");
        if (cardAlertas)
            cardAlertas.hidden = !podeVerEstoque;
        this.definirTexto("titulo-alertas", tipo === "ESTOQUISTA" ? "Fila de tarefas" : "Pendências do estoque");
        this.definirHTML("sub-alertas", `<span id="kpi-produtos-vencidos">${vencidos.length} item(ns)</span> vencido(s) com saldo, ${aVencer.length} vencendo em até 7 dias e ${abaixoMin.length} abaixo do mínimo.`);
        this.definirTexto("kpi-produtos-vencidos", `${vencidos.length} item(ns)`);
        const tbodyAlertas = this.el("tbody-alertas-estoque");
        if (tbodyAlertas) {
            const podeCompras = logado?.temAcessoModulo(ModuloSistema.COMPRAS) ?? false;
            const codigosAVencer = new Set(aVencer.map(p => p.getCodigoBarras()));
            const prioridade = (p) => (p.getQtdEstoque() > 0 && p.estaVencido()) ? 0 : codigosAVencer.has(p.getCodigoBarras()) ? 1 : 2;
            const lista = this.sistema.listarProdutos()
                .filter((p) => p.abaixoDoEstoqueMinimo() || (p.getQtdEstoque() > 0 && p.estaVencido()) || codigosAVencer.has(p.getCodigoBarras()))
                .sort((a, b) => prioridade(a) - prioridade(b));
            const limite = tipo === "GERENTE" && !this.mostrarTodasPendencias ? 5 : lista.length;
            const restantes = lista.length - limite;
            tbodyAlertas.innerHTML = (lista.length === 0
                ? `<tr><td colspan="5" class="empty-msg">Nenhuma pendência. Estoque e validades em dia.</td></tr>`
                : lista.slice(0, limite).map((p) => {
                    const selos = [];
                    const vencidoComSaldo = p.getQtdEstoque() > 0 && p.estaVencido();
                    if (vencidoComSaldo || codigosAVencer.has(p.getCodigoBarras()))
                        selos.push(this.seloValidade(p));
                    if (p.abaixoDoEstoqueMinimo())
                        selos.push(`<span class="selo selo-alerta">Abaixo do mínimo</span>`);
                    const acoes = [];
                    if (p.estaVencido())
                        acoes.push(this.botoesValidade(p));
                    if (p.abaixoDoEstoqueMinimo() && podeCompras)
                        acoes.push(`<button type="button" class="btn btn-secundario btn-pequeno" data-repor="${this.escaparHTML(p.getCodigoBarras())}">Repor</button>`);
                    if (!vencidoComSaldo && codigosAVencer.has(p.getCodigoBarras()))
                        acoes.push(`<span class="dica">Expor na frente da gôndola</span>`);
                    return `<tr>
                        <td><strong>${this.escaparHTML(p.getDescricaoProduto())}</strong><span class="sub">${this.escaparHTML(p.getCategoria().getNomeCategoria())}, <code>${this.escaparHTML(p.getCodigoBarras())}</code></span></td>
                        <td>${selos.join(" ")}</td>
                        <td class="num">${p.getQtdEstoque()} ${this.escaparHTML(p.getUnidadeMedida())}</td>
                        <td class="num">${p.getEstoqueMinimo()}</td>
                        <td class="acoes-col">${acoes.join(" ") || "—"}</td>
                    </tr>`;
                }).join("")) + (restantes > 0 ? `<tr><td colspan="5" class="mais-linhas"><button type="button" class="btn-texto" data-acao="todas-pendencias">Mostrar mais ${restantes} pendência(s)</button></td></tr>`
                : tipo === "GERENTE" && this.mostrarTodasPendencias && lista.length > 5 ? `<tr><td colspan="5" class="mais-linhas"><button type="button" class="btn-texto" data-acao="todas-pendencias">Mostrar só as 5 principais</button></td></tr>` : "");
        }
    }
    htmlInicioGerente(vencidos, abaixoMin, aVencer) {
        const hoje = this.relatorios.resumir(this.relatorios.vendasDoDia(0));
        const agora = new Date();
        const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
        const ontemAteAgora = this.relatorios.vendasDoDia(1).filter(v => {
            const d = RelatoriosGerenciais.converterDataHora(v.getDataHoraVenda());
            return !!d && d.getHours() * 60 + d.getMinutes() <= minutosAgora;
        });
        const ontem = this.relatorios.resumir(ontemAteAgora);
        const caixas = this.sistema.listarCaixas();
        const abertas = this.sistema.listarSessoesCaixa().filter(s => s.estaAberta());
        const serie = this.relatorios.seriePorDia(7);
        const totalSemana = serie.reduce((s, p) => s + p.valor, 0);
        const pendencias = vencidos + abaixoMin + aVencer;
        const ultimoFechamento = this.relatorios.fechamentos()[0];
        return `<h2 class="sr-only">Visão geral da loja</h2>
        <div class="kpis">
            <div class="kpi"><span class="kpi-rotulo">Faturamento hoje</span><span class="kpi-valor">${this.formatarMoeda(hoje.faturamento)}</span>
                <p class="kpi-nota">${ontem.faturamento > 0 ? `${this.variacao(hoje.faturamento, ontem.faturamento)} sobre ontem no mesmo horário` : "Ontem não teve vendas até esta hora"}</p></div>
            <div class="kpi"><span class="kpi-rotulo">Ticket médio</span><span class="kpi-valor">${this.formatarMoeda(hoje.ticketMedio)}</span>
                <p class="kpi-nota">${hoje.qtdVendas} venda(s) e ${hoje.itensVendidos} item(ns) hoje</p></div>
            <div class="kpi"><span class="kpi-rotulo">Itens vendidos hoje</span><span class="kpi-valor">${hoje.itensVendidos}</span>
                <p class="kpi-nota">${hoje.qtdVendas ? (hoje.itensVendidos / hoje.qtdVendas).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : 0} item(ns) por venda</p></div>
            <div class="kpi"><span class="kpi-rotulo">Caixas em operação</span><span class="kpi-valor">${abertas.length} de ${caixas.length}</span>
                <p class="kpi-nota">${pendencias > 0 ? `${pendencias} pendência(s) de estoque abaixo` : "Estoque sem pendências"}</p></div>
        </div>
        <div class="grade-3-1">
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Vendas dos últimos 7 dias</h2><p>${this.formatarMoeda(totalSemana)} no total, ${serie.reduce((s, p) => s + p.quantidade, 0)} vendas</p></div>
                <button type="button" class="btn btn-secundario btn-pequeno" data-ir-aba="relatorios">Ver relatórios</button></div>
                ${this.graficoBarras(serie, { destacarUltimo: true })}
            </div>
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Caixas agora</h2><p>${ultimoFechamento?.diferenca ? `Último fechamento: ${this.textoDiferenca(ultimoFechamento.diferenca)}` : "Último fechamento sem diferença"}</p></div><button type="button" class="btn btn-secundario btn-pequeno" data-acao="ver-caixas">Gerenciar</button></div>
                <div class="lista-status">${caixas.map(c => {
            const s = abertas.find(x => x.getCaixa().getIdCaixa() === c.getIdCaixa());
            if (s)
                return `<div class="lista-status-item"><div><b>Caixa ${c.getNumeroCaixa()}</b><small>${this.escaparHTML(s.getFuncionario().getNomeFuncionario())}, desde ${this.escaparHTML(this.horaDe(s.getDataAbertura()))}</small></div><span class="direita">${this.formatarMoeda(s.calcularTotalVendas())}<br><small>${s.getVendas().length} venda(s)</small></span></div>`;
            return `<div class="lista-status-item"><div><b>Caixa ${c.getNumeroCaixa()}</b><small>${c.getStatusCaixa() === StatusCaixa.MANUTENCAO ? "Em manutenção" : "Fechado"}</small></div><span class="selo selo-neutro">${c.getStatusCaixa() === StatusCaixa.MANUTENCAO ? "Manutenção" : "Livre"}</span></div>`;
        }).join("")}</div>
            </div>
        </div>`;
    }
    htmlInicioCaixa(logado) {
        const sessao = this.sistema.obterSessaoSelecionada();
        const minha = sessao && sessao.getFuncionario().getIdFuncionario() === logado.getIdFuncionario() ? sessao : undefined;
        const minhasHoje = this.relatorios.vendasDoDia(0).filter(v => v.getOperadorVenda().getIdFuncionario() === logado.getIdFuncionario());
        const resumo = this.relatorios.resumir(minhasHoje);
        const heroi = minha
            ? `<div class="heroi">
                <div><h2>Caixa ${minha.getCaixa().getNumeroCaixa()} aberto</h2>
                <p>Desde ${this.escaparHTML(this.horaDe(minha.getDataAbertura()))}, com fundo de troco de ${this.formatarMoeda(minha.getValorInicial())}.</p>
                <div class="heroi-dado">
                    <div><strong>${this.formatarMoeda(minha.calcularSaldoEsperado())}</strong><span>em dinheiro na gaveta</span></div>
                    <div><strong>${this.formatarMoeda(minha.calcularTotalDigital())}</strong><span>em PIX e cartões</span></div>
                    <div><strong>${minha.getVendas().length}</strong><span>vendas nesta sessão</span></div>
                </div></div>
                <div class="heroi-acoes"><button type="button" class="btn btn-heroi" data-ir-aba="pdv">Ir para o caixa</button><button type="button" class="btn btn-heroi-sec" data-acao="fechar-caixa">Fechar caixa</button></div>
              </div>`
            : `<div class="heroi">
                <div><h2>Seu caixa está fechado</h2><p>Conte o dinheiro da gaveta e abra um caixa livre para começar a vender.</p></div>
                <div class="heroi-acoes"><button type="button" class="btn btn-heroi" data-acao="abrir-caixa">Abrir caixa</button></div>
              </div>`;
        return `<h2 class="sr-only">Seu turno no caixa</h2>${heroi}
        <div class="grade-3-1">
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Suas últimas vendas</h2><p>Registradas por você hoje.</p></div><button type="button" class="btn btn-secundario btn-pequeno" data-ir-aba="pdv">Nova venda</button></div>
                <div class="lista-status">${minhasHoje.length === 0 ? `<p class="dica">Nenhuma venda sua hoje ainda.</p>` : minhasHoje.slice(0, 6).map(v => this.linhaVenda(v)).join("")}</div>
            </div>
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Seu dia</h2><p>Somente vendas feitas por você.</p></div></div>
                <dl class="lista-valores">
                    <div><dt>Vendas</dt><dd>${resumo.qtdVendas}</dd></div>
                    <div><dt>Total vendido</dt><dd>${this.formatarMoeda(resumo.faturamento)}</dd></div>
                    <div><dt>Ticket médio</dt><dd>${this.formatarMoeda(resumo.ticketMedio)}</dd></div>
                    <div><dt>Itens passados</dt><dd>${resumo.itensVendidos}</dd></div>
                </dl>
                <p class="dica">Atalhos no caixa: <kbd>/</kbd> busca produto, <kbd>F2</kbd> finaliza a venda.</p>
            </div>
        </div>`;
    }
    htmlInicioEstoquista(vencidos, abaixoMin, aVencer) {
        const ultimasCompras = this.sistema.listarCompras().slice(0, 1)[0];
        return `<h2 class="sr-only">Tarefas do estoque</h2>
        <div class="tarefas">
            <button type="button" class="tarefa ${vencidos ? "perigo" : "ok"}" data-filtro-estoque="vencido"><span class="tarefa-num">${vencidos}</span><span><b>Vencidos com saldo</b><small>${vencidos ? "Dar baixa e registrar a perda" : "Nada vencido na prateleira"}</small></span></button>
            <button type="button" class="tarefa ${aVencer ? "alerta" : "ok"}" data-filtro-estoque="avencer"><span class="tarefa-num">${aVencer}</span><span><b>Vencem em 7 dias</b><small>Priorizar na frente da gôndola</small></span></button>
            <button type="button" class="tarefa ${abaixoMin ? "alerta" : "ok"}" data-ir-aba="compras"><span class="tarefa-num">${abaixoMin}</span><span><b>Abaixo do mínimo</b><small>${abaixoMin ? "Montar a nota de reposição" : "Nada para repor"}</small></span></button>
        </div>
        ${ultimasCompras ? `<p class="dica" style="margin:-6px 0 16px">Última compra: nota #${ultimasCompras.getIdCompra()} de ${this.escaparHTML(ultimasCompras.getFornecedor().getRazaoSocial())}, ${this.escaparHTML(ultimasCompras.getDataCompra())}.</p>` : ""}`;
    }
    htmlInicioColaborador(logado) {
        const liberados = this.sistema.obterResumoPermissoes(logado).filter(p => p.permitido);
        return `<h2 class="sr-only">Painel personalizado</h2><div class="heroi">
            <div><h2>Olá, ${this.escaparHTML(logado.getNomeFuncionario())}</h2>
            <p>${liberados.length > 0
            ? `Seu cargo (${this.escaparHTML(logado.getCargo().getNomeCargo())}) libera: ${liberados.map(p => this.escaparHTML(p.nome)).join(", ")}.`
            : "Seu cargo ainda não tem módulos liberados. Peça à gerência uma liberação em Equipe."}</p></div>
            <div class="heroi-acoes">${liberados.map(p => `<button type="button" class="btn btn-heroi" data-ir-aba="${p.aba}">${this.escaparHTML(this.nomesModulos[p.modulo])}</button>`).join("")}</div>
        </div>`;
    }
    // ==================== RELATÓRIOS (GERÊNCIA) ====================
    configurarEventosRelatorios() {
        this.el("rel-periodos")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-periodo]");
            if (!botao?.dataset.periodo)
                return;
            this.periodoRelatorio = botao.dataset.periodo;
            this.renderizarRelatorios();
        });
        this.el("btn-exportar-csv")?.addEventListener("click", () => {
            if (!this.navegadorReal())
                return;
            const csv = this.relatorios.vendasEmCsv(this.relatorios.vendasDoPeriodo(this.periodoRelatorio));
            const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = `vendas-${this.periodoRelatorio}-${new Date().toISOString().slice(0, 10)}.csv`;
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        });
    }
    renderizarRelatorios() {
        const container = this.el("relatorio-conteudo");
        if (!container || !this.sistema.getFuncionarioLogado()?.ehGerente())
            return;
        for (const b of this.todos("#rel-periodos [data-periodo]"))
            this.alternarClasse(b, "ativo", b.dataset?.periodo === this.periodoRelatorio);
        const p = this.periodoRelatorio;
        const vendas = this.relatorios.vendasDoPeriodo(p);
        const r = this.relatorios.resumir(vendas);
        const nomePeriodo = { hoje: "hoje", "7d": "nos últimos 7 dias", "30d": "nos últimos 30 dias", tudo: "em todo o histórico" };
        const serie = p === "hoje" ? this.relatorios.seriePorHora(vendas) : this.relatorios.seriePorDia(p === "7d" ? 7 : p === "30d" ? 30 : 14);
        const estoque = this.relatorios.valorEmEstoque();
        const fechamentos = this.relatorios.fechamentos();
        const somaDif = fechamentos.reduce((s, f) => s + (f.diferenca ?? 0), 0);
        const ehDono = this.sistema.getFuncionarioLogado()?.ehDono() ?? false;
        container.innerHTML = `
        <div class="kpis">
            <div class="kpi"><span class="kpi-rotulo">Faturamento</span><span class="kpi-valor">${this.formatarMoeda(r.faturamento)}</span><p class="kpi-nota">${nomePeriodo[p]}</p></div>
            <div class="kpi"><span class="kpi-rotulo">Vendas</span><span class="kpi-valor">${r.qtdVendas}</span><p class="kpi-nota">${r.itensVendidos} item(ns) vendidos</p></div>
            <div class="kpi"><span class="kpi-rotulo">Ticket médio</span><span class="kpi-valor">${this.formatarMoeda(r.ticketMedio)}</span><p class="kpi-nota">por venda</p></div>
            ${ehDono
            ? `<div class="kpi"><span class="kpi-rotulo">Lucro bruto</span><span class="kpi-valor">${this.formatarMoeda(r.margemBruta)}</span><p class="kpi-nota">${this.formatarPercentual(r.margemPercentual)}, custo estimado ${this.formatarMoeda(r.custoEstimado)}</p></div>`
            : `<div class="kpi"><span class="kpi-rotulo">Itens por venda</span><span class="kpi-valor">${r.qtdVendas ? (r.itensVendidos / r.qtdVendas).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : 0}</span><p class="kpi-nota">média ${nomePeriodo[p]}</p></div>`}
        </div>
        <div class="grade-3-1">
            <div class="bloco"><div class="bloco-cab"><div><h2>${p === "hoje" ? "Movimento por horário" : "Faturamento por dia"}</h2><p>${p === "hoje" ? "Ajuda a escalar o caixa nos horários de pico." : "Passe o mouse nas barras para ver o número de vendas."}</p></div></div>
                ${this.graficoBarras(serie, { destacarUltimo: p !== "hoje", rotuloACada: serie.length > 15 ? 5 : undefined, mostrarValores: serie.length <= 15, largura: serie.length > 15 ? 900 : 640 })}</div>
            <div class="bloco"><div class="bloco-cab"><div><h2>Formas de pagamento</h2><p>Valor recebido, já descontado o troco.</p></div></div>
                ${this.barrasHorizontais(this.relatorios.porFormaPagamento(vendas), l => this.formatarMoeda(l.valor), l => `${l.quantidade} pagamento(s)`)}</div>
        </div>
        <div class="grade-2">
            <div class="bloco"><div class="bloco-cab"><div><h2>Mais vendidos</h2><p>Por faturamento ${nomePeriodo[p]}.</p></div></div>
                ${this.barrasHorizontais(this.relatorios.topProdutos(vendas, 6), l => this.formatarMoeda(l.valor), l => `${l.quantidade} un.`)}</div>
            <div class="bloco"><div class="bloco-cab"><div><h2>Vendas por categoria</h2><p>Onde está o faturamento da loja.</p></div></div>
                ${this.barrasHorizontais(this.relatorios.porCategoria(vendas), l => this.formatarMoeda(l.valor), l => `${l.quantidade} un.`)}</div>
        </div>
        <div class="grade-2">
            <div class="bloco"><div class="bloco-cab"><div><h2>Desempenho por operador</h2><p>Quem registrou as vendas.</p></div></div>
                ${this.barrasHorizontais(this.relatorios.porOperador(vendas), l => this.formatarMoeda(l.valor), l => `${l.quantidade} venda(s)`)}</div>
            <div class="bloco"><div class="bloco-cab"><div><h2>Estoque parado</h2><p>Dinheiro investido nas prateleiras hoje.</p></div></div>
                <dl class="lista-valores">
                    <div><dt>Valor a preço de custo</dt><dd>${this.formatarMoeda(estoque.custo)}</dd></div>
                    <div><dt>Valor a preço de venda</dt><dd>${this.formatarMoeda(estoque.venda)}</dd></div>
                    ${ehDono ? `<div><dt>Lucro bruto potencial</dt><dd>${this.formatarMoeda(estoque.venda - estoque.custo)}</dd></div>` : ""}
                    <div><dt>Produtos vencendo em 7 dias</dt><dd>${this.relatorios.produtosAVencer(7).length}</dd></div>
                </dl></div>
        </div>
        <div class="bloco"><div class="bloco-cab"><div><h2>Fechamentos de caixa</h2><p>${fechamentos.length} fechamento(s); diferença acumulada: ${this.textoDiferenca(Math.round(somaDif * 100) / 100)}</p></div></div>
            <div class="tabela-rolagem"><table class="tabela"><thead><tr><th>Sessão</th><th>Caixa</th><th>Responsável</th><th>Fechamento</th><th class="num">Vendas</th><th class="num">Esperado</th><th class="num">Contado</th><th class="num">Diferença</th></tr></thead><tbody>
            ${fechamentos.length === 0 ? `<tr><td colspan="8" class="empty-msg">Nenhum caixa fechado ainda.</td></tr>` : fechamentos.slice(0, 20).map(f => `<tr>
                <td>#${f.sessao.getIdSessao()}</td><td>Caixa ${f.sessao.getCaixa().getNumeroCaixa()}</td>
                <td>${this.escaparHTML(f.sessao.getFuncionario().getNomeFuncionario())}</td><td>${this.escaparHTML(f.sessao.getDataFechamento() ?? "")}</td>
                <td class="num">${this.formatarMoeda(f.sessao.calcularTotalVendas())}</td>
                <td class="num">${f.esperado === undefined ? "—" : this.formatarMoeda(f.esperado)}</td>
                <td class="num">${f.conferido === undefined ? "—" : this.formatarMoeda(f.conferido)}</td>
                <td class="num">${f.diferenca === undefined ? "—" : this.textoDiferenca(f.diferenca)}</td></tr>`).join("")}
            </tbody></table></div>
        </div>`;
    }
    valorComSinal(valor) {
        return `<span class="${valor < 0 ? "valor-negativo" : "valor-positivo"}">${this.formatarMoeda(valor)}</span>`;
    }
    configurarEventosDono() {
        for (const id of ["tab-lucro", "tab-desempenho"]) {
            this.el(id)?.addEventListener("click", evento => {
                const botao = evento.target.closest?.("button[data-periodo-dono]");
                if (!botao?.dataset.periodoDono)
                    return;
                this.periodoDono = botao.dataset.periodoDono;
                this.renderizarDono();
            });
        }
    }
    renderizarDono() {
        if (!this.sistema.getFuncionarioLogado()?.ehDono())
            return;
        for (const b of this.todos("[data-periodo-dono]"))
            this.alternarClasse(b, "ativo", b.dataset?.periodoDono === this.periodoDono);
        this.renderizarLucro();
        this.renderizarDesempenho();
    }
    htmlInicioDono() {
        const v30 = this.relatorios.vendasDoPeriodo("30d");
        const r30 = this.relatorios.resumir(v30);
        // Semanas fechadas (ontem e 6 dias antes) para não comparar um dia pela metade.
        const semana = this.relatorios.resumir(this.relatorios.vendasEntreDias(1, 7));
        const anterior = this.relatorios.resumir(this.relatorios.vendasEntreDias(8, 14));
        const folha = this.relatorios.folhaMensal();
        const resultado = Math.round((r30.margemBruta - folha) * 100) / 100;
        const serie = this.relatorios.seriePorDia(30);
        const produtos = this.relatorios.lucroPorProduto(v30);
        const maisLucrativo = [...produtos].sort((a, b) => b.lucro - a.lucro)[0];
        const categoria = this.relatorios.lucroPorCategoria(v30).sort((a, b) => b.margem - a.margem)[0];
        const melhorDia = this.relatorios.mediaPorDiaDaSemana(v30).sort((a, b) => b.valor - a.valor)[0];
        const vendedor = this.relatorios.porOperador(v30)[0];
        const estoque = this.relatorios.valorEmEstoque();
        const semGiro = this.relatorios.produtosSemGiro(v30);
        const fech = this.relatorios.fechamentos().filter(f => {
            const d = RelatoriosGerenciais.converterDataHora(f.sessao.getDataFechamento() ?? "");
            return !!d && d >= (this.relatorios.inicioDoPeriodo("30d") ?? new Date(0));
        });
        const difCaixa = Math.round(fech.reduce((s, f) => s + (f.diferenca ?? 0), 0) * 100) / 100;
        const fat = r30.faturamento || 1;
        const pct = (v) => Math.max(0, (v / fat) * 100);
        const pCusto = pct(r30.custoEstimado), pFolha = pct(folha), pRes = Math.max(0, 100 - pCusto - pFolha);
        return `<h2 class="sr-only">Visão do dono</h2>
        <div class="kpis">
            <div class="kpi"><span class="kpi-rotulo">Faturamento em 30 dias</span><span class="kpi-valor">${this.formatarMoeda(r30.faturamento)}</span>
                <p class="kpi-nota">Últimos 7 dias fechados: ${this.formatarMoeda(semana.faturamento)}${anterior.faturamento > 0 ? `, ${this.variacao(semana.faturamento, anterior.faturamento)} sobre os 7 anteriores` : ""}</p></div>
            <div class="kpi"><span class="kpi-rotulo">Lucro bruto</span><span class="kpi-valor">${this.formatarMoeda(r30.margemBruta)}</span>
                <p class="kpi-nota">${this.formatarPercentual(r30.margemPercentual)} de margem sobre as vendas</p></div>
            <div class="kpi"><span class="kpi-rotulo">Resultado após salários</span><span class="kpi-valor ${resultado < 0 ? "valor-negativo" : ""}">${this.formatarMoeda(resultado)}</span>
                <p class="kpi-nota">Lucro bruto menos a folha de ${this.formatarMoeda(folha)}</p></div>
            <div class="kpi"><span class="kpi-rotulo">Ticket médio</span><span class="kpi-valor">${this.formatarMoeda(r30.ticketMedio)}</span>
                <p class="kpi-nota">${r30.qtdVendas} vendas em 30 dias</p></div>
        </div>
        <div class="bloco">
            <div class="bloco-cab"><div><h2>Vendas e lucro por dia</h2><p>Últimos 30 dias. A parte escura de cada barra é o lucro bruto.</p></div>
                <div class="legenda"><span><i class="claro"></i>Faturamento</span><span><i></i>Lucro bruto</span></div></div>
            ${this.graficoBarras(serie, { comLucro: true, rotuloACada: 5, mostrarValores: false, largura: 1100 })}
        </div>
        <div class="grade-2">
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Para onde vai cada R$ 100 vendidos</h2><p>Estimativa dos últimos 30 dias.</p></div></div>
                <div class="barra-empilhada" role="img" aria-label="Divisão da receita">
                    <span class="custo" style="width:${Math.min(100, pCusto).toFixed(1)}%"></span>
                    <span class="folha" style="width:${Math.min(100 - Math.min(100, pCusto), pFolha).toFixed(1)}%"></span>
                    <span class="${resultado < 0 ? "prejuizo" : "resultado"}" style="width:${pRes.toFixed(1)}%"></span>
                </div>
                <dl class="lista-valores">
                    <div><dt><span class="ponto" style="background:#c9cfc9"></span>Custo das mercadorias</dt><dd>R$ ${pCusto.toFixed(0)} (${this.formatarMoeda(r30.custoEstimado)})</dd></div>
                    <div><dt><span class="ponto" style="background:#8c9690"></span>Salários da equipe</dt><dd>R$ ${pFolha.toFixed(0)} (${this.formatarMoeda(folha)})</dd></div>
                    <div><dt><span class="ponto" style="background:var(--acc)"></span>Sobra para a loja</dt><dd>${resultado < 0 ? `<span class="valor-negativo">prejuízo de ${this.formatarMoeda(-resultado)}</span>` : `R$ ${pRes.toFixed(0)} (${this.formatarMoeda(resultado)})`}</dd></div>
                </dl>
                <p class="dica">Não inclui aluguel, energia e impostos, que não são registrados no sistema.</p>
            </div>
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Destaques do mês</h2><p>O que mais pesa no resultado.</p></div></div>
                <div class="destaques">
                    <div class="destaque"><small>Melhor dia da semana</small><b>${melhorDia && melhorDia.valor > 0 ? this.escaparHTML(melhorDia.nome) : "—"}</b><span>${melhorDia ? `${this.formatarMoeda(melhorDia.valor)} em média` : ""}</span></div>
                    <div class="destaque"><small>Produto que mais dá lucro</small><b>${maisLucrativo ? this.escaparHTML(maisLucrativo.nome) : "—"}</b><span>${maisLucrativo ? `${this.formatarMoeda(maisLucrativo.lucro)} de lucro` : ""}</span></div>
                    <div class="destaque"><small>Categoria com maior margem</small><b>${categoria ? this.escaparHTML(categoria.nome) : "—"}</b><span>${categoria ? `${this.formatarPercentual(categoria.margem)} de margem` : ""}</span></div>
                    <div class="destaque"><small>Quem mais vendeu</small><b>${vendedor ? this.escaparHTML(vendedor.nome) : "—"}</b><span>${vendedor ? `${this.formatarMoeda(vendedor.valor)} em ${vendedor.quantidade} vendas` : ""}</span></div>
                    <div class="destaque"><small>Dinheiro parado em estoque</small><b>${this.formatarMoeda(estoque.custo)}</b><span>${semGiro.length} produto(s) sem venda no mês</span></div>
                    <div class="destaque"><small>Diferenças de caixa no mês</small><b>${difCaixa === 0 ? "Nenhuma" : this.textoDiferenca(difCaixa)}</b><span>${fech.filter(f => (f.diferenca ?? 0) !== 0).length} de ${fech.length} fechamento(s) com diferença</span></div>
                </div>
                <div class="bloco-rodape" style="display:flex;gap:8px;flex-wrap:wrap">
                    <button type="button" class="btn btn-secundario btn-pequeno" data-ir-aba="lucro">Ver lucratividade</button>
                    <button type="button" class="btn btn-secundario btn-pequeno" data-ir-aba="desempenho">Ver desempenho da equipe</button>
                </div>
            </div>
        </div>`;
    }
    renderizarLucro() {
        const container = this.el("lucro-conteudo");
        if (!container)
            return;
        const p = this.periodoDono;
        const vendas = this.relatorios.vendasDoPeriodo(p);
        const r = this.relatorios.resumir(vendas);
        const produtos = this.relatorios.lucroPorProduto(vendas);
        const porLucro = [...produtos].sort((a, b) => b.lucro - a.lucro);
        const categorias = this.relatorios.lucroPorCategoria(vendas);
        const semGiro = this.relatorios.produtosSemGiro(vendas);
        const compras = this.relatorios.comprasDoPeriodo(p);
        const contar = (c) => produtos.filter(x => x.classeABC === c);
        const fatClasse = (c) => contar(c).reduce((s, x) => s + x.receita, 0);
        const fat = r.faturamento || 1;
        container.innerHTML = `
        <div class="kpis">
            <div class="kpi"><span class="kpi-rotulo">Receita</span><span class="kpi-valor">${this.formatarMoeda(r.faturamento)}</span><p class="kpi-nota">${r.qtdVendas} vendas ${this.nomesPeriodo[p]}</p></div>
            <div class="kpi"><span class="kpi-rotulo">Custo das mercadorias</span><span class="kpi-valor">${this.formatarMoeda(r.custoEstimado)}</span><p class="kpi-nota">pelo custo atual de cada produto</p></div>
            <div class="kpi"><span class="kpi-rotulo">Lucro bruto</span><span class="kpi-valor">${this.formatarMoeda(r.margemBruta)}</span><p class="kpi-nota">${r.itensVendidos} itens vendidos</p></div>
            <div class="kpi"><span class="kpi-rotulo">Margem</span><span class="kpi-valor">${this.formatarPercentual(r.margemPercentual)}</span><p class="kpi-nota">de cada venda vira lucro bruto</p></div>
        </div>
        <div class="grade-3-1">
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Lucro por produto</h2><p>Do que mais deixa lucro para o que menos deixa. Classe A: produtos que somam 80% do faturamento.</p></div></div>
                <div class="tabela-rolagem"><table class="tabela tabela-compacta">
                    <thead><tr><th>Classe</th><th>Produto</th><th class="num">Qtd.</th><th class="num">Receita</th><th class="num">Lucro</th><th class="num">Margem</th></tr></thead>
                    <tbody>${porLucro.length === 0 ? `<tr><td colspan="6" class="empty-msg">Nenhuma venda no período.</td></tr>` : porLucro.slice(0, 15).map(l => `<tr>
                        <td><span class="abc ${l.classeABC}">${l.classeABC}</span></td>
                        <td><strong>${this.escaparHTML(l.nome)}</strong><span class="sub">${this.escaparHTML(l.categoria)}</span></td>
                        <td class="num">${l.quantidade}</td><td class="num">${this.formatarMoeda(l.receita)}</td>
                        <td class="num"><strong>${this.valorComSinal(l.lucro)}</strong></td><td class="num">${this.formatarPercentual(l.margem)}</td></tr>`).join("")}</tbody>
                </table></div>
                ${porLucro.length > 15 ? `<p class="dica" style="margin-top:10px">Mostrando 15 de ${porLucro.length} produtos vendidos.</p>` : ""}
            </div>
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Lucro por categoria</h2><p>Com a margem de cada uma.</p></div></div>
                ${this.barrasHorizontais(categorias, l => this.formatarMoeda(l.valor), l => `margem ${this.formatarPercentual(l.margem)}`)}
            </div>
        </div>
        <div class="grade-2">
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Curva ABC</h2><p>Poucos produtos costumam trazer a maior parte do dinheiro.</p></div></div>
                <dl class="lista-valores">
                    <div><dt><span class="abc A">A</span> ${contar("A").length} produto(s)</dt><dd>${this.formatarPercentual((fatClasse("A") / fat) * 100)} do faturamento</dd></div>
                    <div><dt><span class="abc B">B</span> ${contar("B").length} produto(s)</dt><dd>${this.formatarPercentual((fatClasse("B") / fat) * 100)}</dd></div>
                    <div><dt><span class="abc C">C</span> ${contar("C").length} produto(s)</dt><dd>${this.formatarPercentual((fatClasse("C") / fat) * 100)}</dd></div>
                    <div><dt>Compras de mercadoria no período</dt><dd>${this.formatarMoeda(compras.reduce((s, c) => s + c.getValorTotal(), 0))} em ${compras.length} nota(s)</dd></div>
                </dl>
                <p class="dica">Produtos A nunca podem faltar na prateleira; os C são candidatos a sair do mix.</p>
            </div>
            <div class="bloco">
                <div class="bloco-cab"><div><h2>Produtos sem venda</h2><p>Têm saldo, mas não venderam ${this.nomesPeriodo[p]}.</p></div></div>
                ${semGiro.length === 0 ? `<p class="dica">Todos os produtos com saldo venderam no período.</p>` : `<div class="lista-status">${semGiro.slice(0, 8).map(x => `<div class="lista-status-item"><div><b>${this.escaparHTML(x.produto.getDescricaoProduto())}</b><small>${x.produto.getQtdEstoque()} un. paradas</small></div><span class="direita">${this.formatarMoeda(x.valorParado)}</span></div>`).join("")}</div>`}
            </div>
        </div>`;
    }
    renderizarDesempenho() {
        const container = this.el("desempenho-conteudo");
        if (!container)
            return;
        const p = this.periodoDono;
        const donos = new Set(this.sistema.listarFuncionarios(true).filter(f => f.ehDono()).map(f => f.getIdFuncionario()));
        const dados = this.relatorios.desempenhoFuncionarios(p).filter(d => !donos.has(d.idFuncionario));
        const r = this.relatorios.resumir(this.relatorios.vendasDoPeriodo(p));
        const ativos = this.sistema.listarFuncionarios().filter(f => !f.ehDono());
        const folha = this.relatorios.folhaMensal();
        const folhaPeriodo = folha * this.diasPeriodo[p] / 30;
        const operadores = dados.filter(d => d.vendas > 0 || d.turnos > 0).sort((a, b) => b.faturamento - a.faturamento);
        const gestao = dados.filter(d => d.vendas === 0 && d.turnos === 0);
        container.innerHTML = `
        <div class="kpis">
            <div class="kpi"><span class="kpi-rotulo">Funcionários ativos</span><span class="kpi-valor">${ativos.length}</span><p class="kpi-nota">${this.sistema.listarFuncionariosDesligados().length} desligado(s) no histórico</p></div>
            <div class="kpi"><span class="kpi-rotulo">Folha mensal</span><span class="kpi-valor">${this.formatarMoeda(folha)}</span><p class="kpi-nota">soma dos salários base</p></div>
            <div class="kpi"><span class="kpi-rotulo">Venda por funcionário</span><span class="kpi-valor">${this.formatarMoeda(ativos.length ? r.faturamento / ativos.length : 0)}</span><p class="kpi-nota">${this.nomesPeriodo[p]}</p></div>
            <div class="kpi"><span class="kpi-rotulo">Salários sobre as vendas</span><span class="kpi-valor">${r.faturamento > 0 ? this.formatarPercentual((folhaPeriodo / r.faturamento) * 100) : "—"}</span><p class="kpi-nota">folha proporcional ao período</p></div>
        </div>
        <div class="bloco">
            <div class="bloco-cab"><div><h2>Frente de caixa</h2><p>Quem vendeu, quanto, e como fechou o caixa ${this.nomesPeriodo[p]}.</p></div></div>
            <div class="tabela-rolagem"><table class="tabela">
                <thead><tr><th>Funcionário</th><th class="num">Vendas</th><th class="num">Faturamento</th><th class="num">Ticket médio</th><th class="num">Lucro gerado</th><th class="num">Turnos</th><th class="num">Média por turno</th><th class="num">Diferença de caixa</th><th class="num">Com cliente</th><th class="num">Vende x salário</th></tr></thead>
                <tbody>${operadores.length === 0 ? `<tr><td colspan="10" class="empty-msg">Nenhuma venda no período.</td></tr>` : operadores.map((d, i) => {
            const salarioPeriodo = d.salario * this.diasPeriodo[p] / 30;
            return `<tr>
                    <td><div class="pessoa">${i === 0 && d.faturamento > 0 ? `<span class="medalha" title="Maior faturamento">1</span>` : ""}<div><strong class="sem-quebra">${this.escaparHTML(d.nome)}</strong><span class="sub">${this.escaparHTML(d.cargo)}${d.ativo ? "" : ", desligado"}</span></div></div></td>
                    <td class="num">${d.vendas}</td><td class="num"><strong>${this.formatarMoeda(d.faturamento)}</strong></td>
                    <td class="num">${this.formatarMoeda(d.ticketMedio)}</td>
                    <td class="num">${this.formatarMoeda(d.lucroGerado)}</td><td class="num">${d.turnos}</td><td class="num">${d.turnos ? this.formatarMoeda(d.mediaPorTurno) : "—"}</td>
                    <td class="num">${d.turnosComDiferenca === 0 ? `<span class="diferenca-valor zero">Sem diferença</span>` : `${this.textoDiferenca(d.diferencaCaixa)}<span class="sub">${d.turnosComDiferenca} turno(s)</span>`}</td>
                    <td class="num">${this.formatarPercentual(d.clientesIdentificados)}</td>
                    <td class="num">${salarioPeriodo > 0 ? `${(d.faturamento / salarioPeriodo).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}x` : "—"}</td></tr>`;
        }).join("")}</tbody>
            </table></div>
            <p class="dica" style="margin-top:10px">"Vende x salário": quantas vezes o faturamento do funcionário cobre o próprio salário no período. "Com cliente": vendas com cliente identificado.</p>
        </div>
        <div class="grade-2">
            <div class="bloco"><div class="bloco-cab"><div><h2>Faturamento por operador</h2><p>${this.nomesPeriodo[p]}</p></div></div>
                ${this.barrasHorizontais(operadores.map(d => ({ nome: d.nome, valor: d.faturamento, quantidade: d.vendas })), l => this.formatarMoeda(l.valor), l => `${l.quantidade} venda(s)`)}</div>
            <div class="bloco"><div class="bloco-cab"><div><h2>Estoque e gestão</h2><p>Quem cuida da reposição e dos cadastros.</p></div></div>
                <div class="tabela-rolagem"><table class="tabela tabela-compacta">
                    <thead><tr><th>Funcionário</th><th class="num">Notas</th><th class="num">Comprado</th><th class="num" title="Movimentações de estoque">Mov.</th><th class="num">Salário</th></tr></thead>
                    <tbody>${gestao.map(d => `<tr><td><strong class="sem-quebra">${this.escaparHTML(d.nome)}</strong><span class="sub">${this.escaparHTML(d.cargo)}</span></td>
                        <td class="num">${d.compras}</td><td class="num">${this.formatarMoeda(d.valorCompras)}</td><td class="num">${d.movimentacoes}</td><td class="num">${d.salario > 0 ? this.formatarMoeda(d.salario) : "—"}</td></tr>`).join("") || `<tr><td colspan="5" class="empty-msg">Ninguém nessa função.</td></tr>`}</tbody>
                </table></div></div>
        </div>`;
    }
    // ==================== EQUIPE ====================
    configurarEventosEquipe() {
        this.el("autorizacao-caixa-modulo")?.addEventListener("change", () => this.renderizarEquipe());
        this.el("form-autorizacao-caixa")?.addEventListener("submit", evento => {
            evento.preventDefault();
            try {
                const alvo = Number(this.el("autorizacao-caixa-funcionario").value);
                const permitir = this.el("autorizacao-caixa-acao").value === "conceder";
                const motivo = this.el("autorizacao-caixa-motivo");
                const modulo = (this.el("autorizacao-caixa-modulo")?.value || ModuloSistema.CAIXA);
                this.sistema.alterarAutorizacao(alvo, modulo, permitir, motivo.value);
                motivo.value = "";
                this.exibirNotificacao(`Autorização para ${this.nomesModulos[modulo]} ${permitir ? "concedida" : "revogada"} e registrada.`);
            }
            catch (erro) {
                this.exibirNotificacao(erro.message, "erro");
            }
        });
        const formCargo = this.el("form-novo-cargo");
        formCargo?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const nome = this.el("cargo-nome").value;
                const salario = Number(this.el("cargo-salario").value);
                const permissoes = this.todos('input[name="cargo-permissoes"]:checked').map(input => input.value);
                const cargo = this.sistema.cadastrarCargo(nome, salario, permissoes);
                formCargo.reset?.();
                this.fecharDrawers();
                this.exibirNotificacao(`Cargo "${cargo.getNomeCargo()}" cadastrado.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        const formFuncionario = this.el("form-novo-funcionario");
        formFuncionario?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const valor = (id) => this.el(id).value;
                const telefones = valor("func-telefones").split(",").map((t) => t.trim()).filter(Boolean);
                const func = this.sistema.cadastrarFuncionario(valor("func-cpf"), valor("func-nome"), valor("func-senha"), valor("func-admissao"), Number(valor("func-cargo")), telefones);
                formFuncionario.reset?.();
                this.definirTexto("func-cpf-dica", "");
                this.fecharDrawers();
                this.exibirNotificacao(`Funcionário "${func.getNomeFuncionario()}" cadastrado. Ele já pode entrar com CPF e senha.`);
            }
            catch (e) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
        this.el("tbody-lista-funcionarios")?.addEventListener("click", evento => {
            const botao = evento.target.closest?.("button[data-demitir]");
            if (botao?.dataset.demitir)
                this.prepararDemissao(Number(botao.dataset.demitir));
        });
        this.el("form-demissao")?.addEventListener("submit", evento => {
            evento.preventDefault();
            try {
                const id = Number(this.el("demissao-funcionario-id").value);
                const alvo = this.sistema.buscarFuncionarioPorId(id);
                if (!window.confirm(`Confirmar a demissão de ${alvo.getNomeFuncionario()}? O acesso dele(a) será bloqueado imediatamente.`))
                    return;
                const motivo = this.el("demissao-motivo");
                const data = this.el("demissao-data").value;
                this.sistema.demitirFuncionario(id, motivo.value, data || undefined);
                motivo.value = "";
                this.fecharDrawers();
                this.exibirNotificacao(`${alvo.getNomeFuncionario()} foi desligado(a). O histórico foi preservado.`);
            }
            catch (erro) {
                this.exibirNotificacao(erro.message, "erro");
            }
        });
        const selectRastreio = this.el("select-rastreio-funcionario");
        selectRastreio?.addEventListener("change", () => {
            this.funcionarioRastreioId = Number(selectRastreio.value);
            this.renderizarRastreabilidade();
        });
    }
    /** Espelha as regras do serviço para mostrar o botão Demitir só quando a ação é permitida. */
    podeDemitir(f) {
        const logado = this.sistema.getFuncionarioLogado();
        if (!logado?.ehGerente() || f.getIdFuncionario() === logado.getIdFuncionario() || f.ehDono())
            return false;
        const existeDono = this.sistema.listarFuncionarios().some(x => x.ehDono());
        return !f.ehGerente() || !existeDono || logado.ehDono();
    }
    prepararDemissao(id) {
        try {
            const alvo = this.sistema.buscarFuncionarioPorId(id);
            const vendas = this.sistema.listarVendas().filter(v => v.getOperadorVenda().getIdFuncionario() === id).length;
            const sessao = this.sistema.listarSessoesCaixa().find(s => s.estaAberta() && s.getFuncionario().getIdFuncionario() === id);
            this.definirHTML("demissao-resumo", `<span class="avatar">${this.escaparHTML(this.obterIniciais(alvo.getNomeFuncionario()))}</span>
                <div><b>${this.escaparHTML(alvo.getNomeFuncionario())}</b><small>${this.escaparHTML(alvo.getCargo().getNomeCargo())}, admitido(a) em ${this.escaparHTML(this.formatarDataISO(alvo.getDataAdmissao()))}. ${vendas} venda(s) no histórico.</small></div>`);
            const id_ = this.el("demissao-funcionario-id");
            if (id_)
                id_.value = String(id);
            const data = this.el("demissao-data");
            const hoje = new Date();
            if (data)
                data.value = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
            const confirmar = this.el("btn-confirmar-demissao");
            if (confirmar)
                confirmar.disabled = !!sessao;
            if (sessao)
                this.exibirNotificacao(`${alvo.getNomeFuncionario()} está com o Caixa #${sessao.getCaixa().getNumeroCaixa()} aberto. Feche essa sessão antes de demitir.`, "erro");
            this.abrirDrawer("drawer-demissao");
        }
        catch (erro) {
            this.exibirNotificacao(erro.message, "erro");
        }
    }
    renderizarEquipe() {
        const gerente = this.sistema.getFuncionarioLogado()?.ehGerente() ?? false;
        const modulo = (this.el("autorizacao-caixa-modulo")?.value || ModuloSistema.CAIXA);
        const funcionarios = this.sistema.listarFuncionarios();
        const folha = funcionarios.reduce((s, f) => s + f.getCargo().getSalarioBase(), 0);
        const individuais = funcionarios.reduce((s, f) => s + Object.values(ModuloSistema).filter(m => f.temAutorizacaoModulo(m)).length, 0);
        this.definirHTML("equipe-resumo", `
            <div><strong>${funcionarios.length}</strong><span>funcionários</span></div>
            <div><strong>${this.sistema.listarCargos().length}</strong><span>cargos</span></div>
            ${this.sistema.getFuncionarioLogado()?.ehDono() ? `<div><strong>${this.formatarMoeda(folha)}</strong><span>folha salarial mensal</span></div>` : ""}
            <div><strong>${individuais}</strong><span>liberações individuais ativas</span></div>`);
        this.definirTexto("aviso-autorizacao-caixa", gerente
            ? `Conceda ou revogue acesso individual a ${this.nomesModulos[modulo]}. O que vem do cargo não é afetado.`
            : "Somente um gerente pode alterar autorizações.");
        const salvar = this.el("btn-salvar-autorizacao-caixa");
        if (salvar)
            salvar.disabled = !gerente;
        const selectAlvo = this.el("autorizacao-caixa-funcionario");
        if (selectAlvo) {
            const anterior = selectAlvo.value;
            selectAlvo.innerHTML = '<option value="">Selecione um funcionário</option>' + funcionarios.filter(f => !f.ehGerente() && !f.getCargo().permite(modulo)).map(f => `<option value="${f.getIdFuncionario()}">${this.escaparHTML(f.getNomeFuncionario())}, ${this.escaparHTML(f.getCargo().getNomeCargo())} (${f.temAutorizacaoModulo(modulo) ? "já liberado" : "sem acesso"})</option>`).join("");
            selectAlvo.value = anterior;
        }
        this.definirHTML("tbody-autorizacoes-caixa", this.sistema.listarAutorizacoes().map(r => `<tr><td>${this.escaparHTML(new Date(r.dataHora).toLocaleString("pt-BR"))}</td><td>${this.nomesModulos[r.modulo]}</td><td>${this.escaparHTML(r.nomeFuncionario)} (#${r.idFuncionario})</td><td>${r.antes ? "Autorizado" : "Sem autorização"} → ${r.depois ? "Autorizado" : "Sem autorização"}</td><td>${this.escaparHTML(r.nomeGerente)} (#${r.idGerente})</td><td>${this.escaparHTML(r.motivo)}</td></tr>`).join("") || '<tr><td colspan="6" class="empty-msg">Nenhuma autorização registrada.</td></tr>');
        const admissao = this.el("func-admissao");
        if (admissao && admissao.value === "2026-11-09") {
            const hoje = new Date();
            admissao.value = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
        }
        const selectCargo = this.el("func-cargo");
        if (selectCargo) {
            selectCargo.innerHTML = this.sistema.listarCargos().map((c) => `<option value="${c.getIdCargo()}">${this.escaparHTML(c.getNomeCargo())} (${this.formatarMoeda(c.getSalarioBase())})</option>`).join("");
        }
        this.definirHTML("tbody-lista-funcionarios", funcionarios.map((f) => {
            const acessos = Object.values(ModuloSistema).map(m => {
                const origem = f.ehGerente() ? "Gerente" : f.getCargo().permite(m) ? "Cargo" : f.temAutorizacaoModulo(m) ? "Individual" : "Sem acesso";
                const classe = origem === "Individual" ? "ind" : origem === "Sem acesso" ? "" : "on";
                return `<span class="acesso ${classe}">${this.nomesModulos[m]}: ${origem}</span>`;
            }).join("");
            return `<tr>
                <td><div class="pessoa"><span class="avatar">${this.escaparHTML(this.obterIniciais(f.getNomeFuncionario()))}</span><div><strong>${this.escaparHTML(f.getNomeFuncionario())}</strong><span class="sub">#${f.getIdFuncionario()}</span></div></div></td>
                <td class="sem-quebra">${this.escaparHTML(this.formatarDocumento(f.getCpfFuncionario()))}</td>
                <td><span class="selo selo-neutro">${this.escaparHTML(f.getCargo().getNomeCargo())}</span></td>
                <td class="num">${f.ehDono() ? `<span class="sub">pró-labore</span>` : this.formatarMoeda(f.getCargo().getSalarioBase())}</td>
                <td>${this.escaparHTML(this.formatarDataISO(f.getDataAdmissao()))}</td>
                <td><div class="acessos">${acessos}</div></td>
                <td class="sem-quebra">${this.escaparHTML(f.getTelefones().join(" / ")) || "—"}</td>
                <td class="acoes-col">${this.podeDemitir(f) ? `<button type="button" class="btn-texto perigo" data-demitir="${f.getIdFuncionario()}">Demitir</button>` : ""}</td>
            </tr>`;
        }).join(""));
        const desligados = this.sistema.listarFuncionariosDesligados();
        const blocoDesligados = this.el("bloco-desligados");
        if (blocoDesligados)
            blocoDesligados.hidden = desligados.length === 0;
        this.definirTexto("resumo-desligados", `Funcionários desligados (${desligados.length})`);
        this.definirHTML("tbody-funcionarios-desligados", desligados.map(f => {
            const d = f.getDesligamento();
            return `<tr>
                <td><strong>${this.escaparHTML(f.getNomeFuncionario())}</strong><span class="sub">#${f.getIdFuncionario()}, ${this.escaparHTML(this.formatarDocumento(f.getCpfFuncionario()))}</span></td>
                <td>${this.escaparHTML(f.getCargo().getNomeCargo())}</td>
                <td>${this.escaparHTML(this.formatarDataISO(f.getDataAdmissao()))}</td>
                <td>${this.escaparHTML(this.formatarDataISO(d.dataDesligamento))}</td>
                <td>${this.escaparHTML(d.motivo)}</td>
                <td>${this.escaparHTML(d.nomeResponsavel)}</td>
            </tr>`;
        }).join(""));
        const selectRastreio = this.el("select-rastreio-funcionario");
        if (selectRastreio) {
            selectRastreio.innerHTML = this.sistema.listarFuncionarios(true).map((f) => `<option value="${f.getIdFuncionario()}" ${f.getIdFuncionario() === this.funcionarioRastreioId ? "selected" : ""}>${this.escaparHTML(f.getNomeFuncionario())} (${this.escaparHTML(f.getCargo().getNomeCargo())}${f.estaAtivo() ? "" : ", desligado"})</option>`).join("");
        }
        this.renderizarRastreabilidade();
    }
    renderizarRastreabilidade() {
        const container = this.el("painel-rastreabilidade-detalhes");
        if (!container)
            return;
        try {
            const dados = this.sistema.obterRastreabilidadeFuncionario(this.funcionarioRastreioId);
            const vendas = this.sistema.listarVendas().filter(v => v.getOperadorVenda().getIdFuncionario() === this.funcionarioRastreioId);
            const totalVendas = vendas.reduce((s, v) => s + v.getValorTotal(), 0);
            const lista = (itens, vazio) => `<ul>${itens.length ? itens.join("") : `<li>${vazio}</li>`}</ul>`;
            container.innerHTML = `<div class="rastreio">
                <div class="resumo-faixa">
                    <div><strong>${vendas.length}</strong><span>vendas (${this.formatarMoeda(totalVendas)})</span></div>
                    <div><strong>${dados.sessoesCaixa.length}</strong><span>sessões de caixa</span></div>
                    <div><strong>${dados.comprasRegistradas.length}</strong><span>compras</span></div>
                    <div><strong>${dados.movimentacoesEstoque.length}</strong><span>movimentações</span></div>
                </div>
                <div><h4>Sessões de caixa</h4>${lista(dados.sessoesCaixa.slice(0, 8).map(s => `<li><strong>Sessão #${s.getIdSessao()}</strong>, Caixa ${s.getCaixa().getNumeroCaixa()}, aberta ${this.escaparHTML(s.getDataAbertura())} com ${this.formatarMoeda(s.getValorInicial())}: ${s.estaAberta() ? "aberta" : `fechada (${this.formatarMoeda(s.getValorFinal() || 0)})`}</li>`), "Nenhuma sessão operada.")}</div>
                <div><h4>Compras registradas</h4>${lista(dados.comprasRegistradas.slice(0, 8).map(c => `<li><strong>Compra #${c.getIdCompra()}</strong> (${this.escaparHTML(c.getDataCompra())}), ${this.escaparHTML(c.getFornecedor().getRazaoSocial())}: ${this.formatarMoeda(c.getValorTotal())}</li>`), "Nenhuma compra registrada.")}</div>
                <div><h4>Movimentações de estoque</h4>${lista(dados.movimentacoesEstoque.slice(0, 8).map(m => `<li><strong>${m.getTipo()}</strong> ${m.getQtdMovimentacao()}x ${this.escaparHTML(m.getProduto().getDescricaoProduto())} (${this.escaparHTML(m.getDataHoraMov())})</li>`), "Nenhuma movimentação realizada.")}</div>
            </div>`;
        }
        catch {
            container.innerHTML = `<p class="dica">Selecione um funcionário para ver a rastreabilidade.</p>`;
        }
    }
}


// --- main.js ---


function iniciarAplicacao() {
    const sistema = new GerenciadorSistema(true, { demoAmpliada: true });
    const controlador = new ControladorInterface(sistema, { exigirLoginInicial: true });
    controlador.inicializar();
}
if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciarAplicacao);
    }
    else {
        iniciarAplicacao();
    }
}


})();
