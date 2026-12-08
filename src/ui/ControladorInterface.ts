import {
    Documento,
    Funcionario,
    ObservadorSistema,
    ModuloSistema,
    StatusCaixa,
    TipoMovimentacao
} from "../modelos/Entidades.js";
import { Produto } from "../modelos/EstoqueECompras.js";
import { SessaoCaixa, Venda } from "../modelos/CaixaEVendas.js";
import {
    GerenciadorSistema,
    ItemCompraInput,
    ItemVendaInput,
    PagamentoVendaInput
} from "../servicos/GerenciadorSistema.js";
import { LinhaRanking, PeriodoRelatorio, PontoSerie, RelatoriosGerenciais } from "../servicos/RelatoriosGerenciais.js";

type TipoPerfil = "DONO" | "GERENTE" | "CAIXA" | "ESTOQUISTA" | "COLABORADOR";

interface ConfigPerfil {
    titulo: string;
    subtitulo: string;
    nav: Partial<Record<string, string>>;
    inicio: { titulo: string; subtitulo: string };
}

/**
 * Camada de apresentação (Observer do GerenciadorSistema).
 * Cada perfil (gerente, caixa, estoquista) recebe um espaço de trabalho próprio:
 * cor, menu, página inicial e atalhos diferentes. As regras continuam nos serviços.
 */
export class ControladorInterface implements ObservadorSistema {
    private readonly nomesModulos: Record<ModuloSistema, string> = { CAIXA: "Caixa", ESTOQUE: "Estoque", COMPRAS: "Compras", EQUIPE: "Equipe" };
    private readonly perfis: Record<TipoPerfil, ConfigPerfil> = {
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
    private readonly titulosAbas: Record<string, { titulo: string; subtitulo: string }> = {
        pdv: { titulo: "Frente de caixa", subtitulo: "Bipe o código ou toque no produto para montar a venda" },
        estoque: { titulo: "Estoque", subtitulo: "Catálogo, saldos, validades e movimentações" },
        compras: { titulo: "Compras e reposição", subtitulo: "Sugestão automática, notas de compra e fornecedores" },
        lucro: { titulo: "Lucratividade", subtitulo: "Quanto cada produto e categoria realmente deixa de lucro" },
        desempenho: { titulo: "Desempenho da equipe", subtitulo: "Vendas, caixa e produtividade de cada funcionário" },
        relatorios: { titulo: "Relatórios", subtitulo: "Vendas, margem, formas de pagamento e fechamentos de caixa" },
        equipe: { titulo: "Equipe", subtitulo: "Funcionários, cargos, autorizações e rastreabilidade" }
    };

    private sistema: GerenciadorSistema;
    private relatorios: RelatoriosGerenciais;
    private carrinhoVenda: ItemVendaInput[] = [];
    private pagamentosVenda: PagamentoVendaInput[] = [];
    private itensNovaCompra: ItemCompraInput[] = [];
    private funcionarioRastreioId: number = 2;
    private buscaProdutos: string = "";
    private filtroProdutos: string = "todos";
    private abaAtual = "dashboard";
    private contextoCarrinho: string | null = null;
    private vistaPdv = "vender";
    private buscaPdv = "";
    private categoriaPdv: number | null = null;
    private formaSelecionada = 1;
    private periodoRelatorio: PeriodoRelatorio = "7d";
    private mostrarTodasPendencias = false;
    private custoCompraEditado = false;
    private periodoDono: PeriodoRelatorio = "30d";
    private readonly exigirLoginInicial: boolean;
    private readonly chaveSessaoLogin = "sistema_comercio_login_ativo_v1";

    constructor(sistema: GerenciadorSistema, opcoes?: { exigirLoginInicial?: boolean }) {
        this.sistema = sistema;
        this.relatorios = new RelatoriosGerenciais(sistema);
        this.exigirLoginInicial = !!opcoes?.exigirLoginInicial;
        this.sistema.adicionarObservador(this);
    }

    // ==================== UTILITÁRIOS DE DOM ====================

    private escaparHTML(valor: unknown): string {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[caractere]!));
    }

    private el<T extends HTMLElement = HTMLElement>(id: string): T | null {
        return document.getElementById(id) as T | null;
    }

    private todos<T extends Element = HTMLElement>(seletor: string): T[] {
        const lista = document.querySelectorAll?.(seletor);
        return lista ? Array.from(lista as unknown as ArrayLike<T>) : [];
    }

    private alternarClasse(elemento: Element | null | undefined, classe: string, ligado: boolean): void {
        (elemento as HTMLElement | null)?.classList?.toggle?.(classe, ligado);
    }

    private definirEstilo(elemento: HTMLElement | null, propriedade: "display", valor: string): void {
        if (elemento?.style) elemento.style[propriedade] = valor;
    }

    private definirTexto(idElemento: string, texto: string): void {
        const el = document.getElementById(idElemento);
        if (el) el.textContent = texto;
    }

    private definirHTML(idElemento: string, html: string): void {
        const el = document.getElementById(idElemento);
        if (el) el.innerHTML = html;
    }

    private navegadorReal(): boolean {
        return typeof document !== "undefined" && typeof document.createElement === "function" && typeof document.addEventListener === "function";
    }

    private formatarMoeda(valor: number): string {
        return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    private formatarPercentual(valor: number): string {
        return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`;
    }

    private formatarDataISO(iso?: string): string {
        if (!iso) return "";
        const [a, m, d] = iso.split("-");
        return a && m && d ? `${d}/${m}/${a}` : iso;
    }

    private horaDe(dataHora: string): string {
        return dataHora.split(" ")[1] ?? dataHora;
    }

    private obterIniciais(nome: string): string {
        const partes = nome.trim().split(/\s+/).filter(Boolean);
        if (partes.length === 0) return "--";
        if (partes.length === 1) return partes[0]!.slice(0, 2).toUpperCase();
        return (partes[0]![0]! + partes[partes.length - 1]![0]!).toUpperCase();
    }

    private exibirNotificacao(mensagem: string, tipo: "sucesso" | "erro" = "sucesso"): void {
        const aviso = this.sistema.getAvisoPersistencia();
        if (tipo === "sucesso" && aviso) {
            mensagem = "Atenção: os dados desta aba não estão salvos. " + aviso;
            tipo = "erro";
        }
        const container = document.getElementById("toast-container");
        if (!container) return;
        const toast = document.createElement("div");
        toast.className = `toast toast-${tipo}`;
        toast.textContent = mensagem;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4200);
    }

    // ==================== INICIALIZAÇÃO ====================

    public inicializar(): void {
        if (typeof document === "undefined") return;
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

    private sessaoLoginNavegadorAtiva(): boolean {
        try {
            return typeof globalThis !== "undefined" &&
                "sessionStorage" in globalThis &&
                globalThis.sessionStorage.getItem(this.chaveSessaoLogin) === "1";
        } catch {
            return false;
        }
    }

    private definirSessaoLoginNavegador(ativa: boolean): void {
        try {
            if (typeof globalThis !== "undefined" && "sessionStorage" in globalThis) {
                if (ativa) globalThis.sessionStorage.setItem(this.chaveSessaoLogin, "1");
                else globalThis.sessionStorage.removeItem(this.chaveSessaoLogin);
            }
        } catch {
            // Ambientes sem sessionStorage
        }
    }

    /** Eventos que só existem no navegador real: gavetas, atalhos de teclado, relógio. */
    private configurarEventosGlobais(): void {
        if (!this.navegadorReal()) return;
        document.addEventListener("click", evento => {
            const alvo = evento.target as HTMLElement;
            const abrir = alvo.closest<HTMLElement>("[data-abrir-drawer]");
            if (abrir?.dataset.abrirDrawer) { this.abrirDrawer(abrir.dataset.abrirDrawer); return; }
            if (alvo.closest("[data-fechar-drawer]") || alvo.id === "drawer-fundo") { this.fecharDrawers(); return; }
            const irAba = alvo.closest<HTMLElement>("[data-ir-aba]");
            if (irAba?.dataset.irAba) { this.irPara(irAba.dataset.irAba); }
            const acao = alvo.closest<HTMLElement>("[data-acao]");
            if (acao?.dataset.acao) this.executarAcaoRapida(acao.dataset.acao);
            const filtro = alvo.closest<HTMLElement>("[data-filtro-estoque]");
            if (filtro?.dataset.filtroEstoque) {
                this.filtroProdutos = filtro.dataset.filtroEstoque;
                const select = this.el<HTMLSelectElement>("filtro-produtos");
                if (select) select.value = this.filtroProdutos;
                this.mostrarSubaba("estoque", "catalogo");
                this.renderizarEstoque();
                this.irPara("estoque");
            }
            const vista = alvo.closest<HTMLElement>("[data-pdv-vista]");
            if (vista?.dataset.pdvVista) { this.vistaPdv = vista.dataset.pdvVista; this.renderizarVistasPdv(); }
            const sub = alvo.closest<HTMLElement>(".subaba[data-sub]");
            if (sub) {
                const grupo = sub.closest<HTMLElement>("[data-grupo]")?.dataset.grupo;
                if (grupo && sub.dataset.sub) this.mostrarSubaba(grupo, sub.dataset.sub);
            }
        });
        document.addEventListener("input", evento => {
            const input = evento.target as HTMLInputElement;
            if (!input?.dataset?.documento) return;
            input.value = this.mascararDocumento(input.value, input.dataset.documento);
            this.validarDocumentoDigitado(input);
        });
        document.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("[data-gerar-doc]");
            const input = botao?.dataset.gerarDoc ? this.el<HTMLInputElement>(botao.dataset.gerarDoc) : null;
            if (!input) return;
            input.value = this.gerarDocumentoTeste((input.dataset.documento as "CPF" | "CNPJ") ?? "CPF");
            this.validarDocumentoDigitado(input);
        });
        document.addEventListener("keydown", evento => {
            const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test((evento.target as HTMLElement)?.tagName ?? "");
            if (evento.key === "Escape") { this.fecharDrawers(); this.fecharRecibo(); return; }
            if (this.abaAtual !== "pdv" || !this.sistema.getFuncionarioLogado()) return;
            if (evento.key === "F2") { evento.preventDefault(); this.el("btn-finalizar-venda")?.click(); }
            if (evento.key === "/" && !digitando) { evento.preventDefault(); this.el<HTMLInputElement>("pdv-busca")?.focus(); }
        });
        const relogio = () => {
            const agora = new Date();
            this.definirTexto("relogio", agora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) + ", " + agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
        };
        relogio();
        setInterval(relogio, 30000);
    }

    // ==================== CPF / CNPJ ====================

    private formatarDocumento(valor: string): string {
        const d = Documento.normalizar(valor);
        if (/^\d{14}$/.test(d)) return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
        if (/^\d{11}$/.test(d)) return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
        return valor;
    }

    /** Máscara progressiva enquanto a pessoa digita. */
    private mascararDocumento(valor: string, tipo: string): string {
        const d = valor.replace(/\D/g, "").slice(0, tipo === "CNPJ" ? 14 : 11);
        const grupos = tipo === "CNPJ" ? [[2, "."], [5, "."], [8, "/"], [12, "-"]] : [[3, "."], [6, "."], [9, "-"]];
        let saida = "";
        for (let i = 0; i < d.length; i++) {
            const sep = grupos.find(g => g[0] === i);
            if (sep) saida += sep[1];
            saida += d[i];
        }
        return saida;
    }

    private validarDocumentoDigitado(input: HTMLInputElement): void {
        const tipo = input.dataset?.documento ?? "CPF";
        const dica = this.el(`${input.id}-dica`);
        const digitos = input.value.replace(/\D/g, "");
        const total = tipo === "CNPJ" ? 14 : 11;
        if (!dica) return;
        if (digitos.length === 0) { dica.textContent = ""; dica.className = "dica-doc"; return; }
        if (digitos.length < total) { dica.textContent = `${digitos.length} de ${total} dígitos`; dica.className = "dica-doc"; return; }
        try {
            if (tipo === "CNPJ") Documento.validarCNPJ(digitos); else Documento.validarCPF(digitos);
            dica.textContent = `${tipo} válido`;
            dica.className = "dica-doc ok";
        } catch {
            dica.textContent = "Os dígitos verificadores não conferem. Confira o número ou use um de teste.";
            dica.className = "dica-doc erro";
        }
    }

    /** Gera um CPF ou CNPJ fictício com dígitos verificadores corretos (apenas para testes). */
    private gerarDocumentoTeste(tipo: "CPF" | "CNPJ"): string {
        const base = Array.from({ length: tipo === "CNPJ" ? 8 : 9 }, () => Math.floor(Math.random() * 10));
        if (tipo === "CNPJ") base.push(0, 0, 0, 1);
        if (base.every(n => n === base[0])) base[0] = (base[0]! + 1) % 10;
        const digito = (numeros: number[], pesos: number[]) => {
            const resto = numeros.reduce((s, n, i) => s + n * pesos[i]!, 0) % 11;
            return tipo === "CNPJ" ? (resto < 2 ? 0 : 11 - resto) : ((resto * 10) % 11) % 10;
        };
        if (tipo === "CNPJ") {
            const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
            base.push(digito(base, p1));
            base.push(digito(base, [6, ...p1]));
        } else {
            base.push(digito(base, [10, 9, 8, 7, 6, 5, 4, 3, 2].map(p => p)));
            base.push(digito(base, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]));
        }
        return this.formatarDocumento(base.join(""));
    }

    private executarAcaoRapida(acao: string): void {
        if (acao === "abrir-caixa") { this.irPara("pdv"); this.abrirDrawer("drawer-abrir-caixa"); }
        if (acao === "fechar-caixa") { this.irPara("pdv"); this.abrirDrawer("drawer-fechamento"); }
        if (acao === "ver-caixas") { this.vistaPdv = "caixas"; this.renderizarVistasPdv(); this.irPara("pdv"); }
        if (acao === "todas-pendencias") { this.mostrarTodasPendencias = !this.mostrarTodasPendencias; this.renderizarDashboard(); }
    }

    private irPara(aba: string): void {
        if (!this.podeAcessarAba(aba)) {
            this.exibirNotificacao("Você não tem autorização para acessar este módulo.", "erro");
            return;
        }
        this.abaAtual = aba;
        this.fecharDrawers();
        this.renderizarNavegacao();
        this.renderizarCabecalhoPagina();
        if (typeof window !== "undefined" && typeof window.scrollTo === "function") window.scrollTo({ top: 0 });
    }

    private readonly idsDrawers = ["drawer-abrir-caixa", "drawer-fechamento", "drawer-cliente", "drawer-produto", "drawer-movimentacao",
        "drawer-categoria", "drawer-validade", "drawer-fornecedor", "drawer-funcionario", "drawer-cargo", "drawer-conta", "drawer-demissao"];

    private abrirDrawer(id: string): void {
        for (const outro of this.idsDrawers) { const d = this.el(outro); if (d) d.hidden = outro !== id; }
        const fundo = this.el("drawer-fundo");
        if (fundo) fundo.hidden = false;
        const drawer = this.el(id);
        const primeiro = drawer?.querySelector?.<HTMLElement>("input:not([type=hidden]):not(:disabled), select:not(:disabled), textarea");
        if (this.navegadorReal()) setTimeout(() => primeiro?.focus(), 30);
    }

    private fecharDrawers(): void {
        for (const id of this.idsDrawers) { const d = this.el(id); if (d) d.hidden = true; }
        const fundo = this.el("drawer-fundo");
        if (fundo) fundo.hidden = true;
    }

    private mostrarSubaba(grupo: string, sub: string): void {
        for (const b of this.todos<HTMLElement>(`.subabas[data-grupo="${grupo}"] .subaba`)) this.alternarClasse(b, "ativo", b.dataset.sub === sub);
        for (const p of this.todos<HTMLElement>(`.subpainel[data-grupo="${grupo}"]`)) p.hidden = p.dataset.sub !== sub;
    }

    // ==================== LOGIN ====================

    private fazerLogin(identificador: string, senha: string): void {
        const erroEl = this.el("login-erro");
        try {
            const func = this.sistema.autenticarPorCredencial(identificador, senha);
            this.definirSessaoLoginNavegador(true);
            this.carrinhoVenda = [];
            this.pagamentosVenda = [];
            this.itensNovaCompra = [];
            this.abaAtual = "dashboard";
            this.vistaPdv = "vender";
            const inputSenha = this.el<HTMLInputElement>("login-senha");
            if (inputSenha) inputSenha.value = "";
            if (erroEl) { erroEl.hidden = true; erroEl.textContent = ""; }
            this.renderizarTudo();
            this.exibirNotificacao(`Bem-vindo(a), ${func.getNomeFuncionario()}.`);
        } catch (e: any) {
            if (erroEl) { erroEl.textContent = e.message; erroEl.hidden = false; }
        }
    }

    private configurarEventosLogin(): void {
        const formLogin = this.el<HTMLFormElement>("form-login");
        formLogin?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            const inputId = this.el<HTMLInputElement>("login-identificador");
            const inputSenha = this.el<HTMLInputElement>("login-senha");
            this.fazerLogin(inputId?.value ?? "", inputSenha?.value ?? "");
        });

        const btnToggleSenha = this.el("btn-toggle-senha-login");
        btnToggleSenha?.addEventListener("click", () => {
            const inputSenha = this.el<HTMLInputElement>("login-senha");
            if (!inputSenha) return;
            const mostrar = inputSenha.type === "password";
            inputSenha.type = mostrar ? "text" : "password";
            btnToggleSenha.textContent = mostrar ? "Ocultar" : "Mostrar";
        });

        this.el("btn-sair-sistema")?.addEventListener("click", () => this.sair());
    }

    private sair(): void {
        this.carrinhoVenda = [];
        this.pagamentosVenda = [];
        this.itensNovaCompra = [];
        this.abaAtual = "dashboard";
        this.definirSessaoLoginNavegador(false);
        this.fecharDrawers();
        this.sistema.encerrarSessaoUsuario();
        this.renderizarTudo();
    }

    public atualizar(_evento: string, _dados?: unknown): void {
        if (typeof document === "undefined") return;
        this.renderizarTudo();
    }

    // ==================== NAVEGAÇÃO ====================

    private configurarNavegacaoAbas(): void {
        this.todos<HTMLButtonElement>(".nav-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const alvo = btn.dataset.tab;
                if (!alvo) return;
                if (!this.podeAcessarAba(alvo)) { this.exibirNotificacao("Você não tem autorização para acessar esta aba.", "erro"); return; }
                this.abaAtual = alvo;
                this.renderizarNavegacao();
                this.renderizarCabecalhoPagina();
            });
        });
    }

    private podeAcessarAba(aba: string): boolean {
        const logado = this.sistema.getFuncionarioLogado();
        if (!logado) return false;
        if (aba === "dashboard") return true;
        if (aba === "relatorios") return logado.ehGerente();
        if (aba === "lucro" || aba === "desempenho") return logado.ehDono();
        // O dono acompanha resultados; a operação do dia a dia fica com a equipe.
        if (logado.ehDono() && (aba === "pdv" || aba === "estoque" || aba === "compras")) return false;
        const modulos: Record<string, ModuloSistema> = { pdv: ModuloSistema.CAIXA, estoque: ModuloSistema.ESTOQUE, compras: ModuloSistema.COMPRAS, equipe: ModuloSistema.EQUIPE };
        return !!modulos[aba] && logado.temAcessoModulo(modulos[aba]!);
    }

    private renderizarEstadoLogin(): void {
        const logado = this.sistema.getFuncionarioLogado();
        const telaLogin = this.el("tela-login");
        const appShell = this.el("app-shell");
        if (telaLogin) telaLogin.hidden = !!logado;
        if (appShell) appShell.hidden = !logado;
    }

    private renderizarNavegacao(): void {
        if (!this.podeAcessarAba(this.abaAtual)) this.abaAtual = "dashboard";
        this.todos<HTMLButtonElement>(".nav-btn").forEach(btn => {
            const aba = btn.dataset.tab || "";
            btn.hidden = !this.podeAcessarAba(aba); btn.disabled = btn.hidden;
            btn.classList?.toggle("active", aba === this.abaAtual);
            btn.setAttribute?.("aria-current", aba === this.abaAtual ? "page" : "false");
        });
        this.todos<HTMLElement>(".tab-section").forEach(sec => {
            const aba = sec.id.replace("tab-", "");
            sec.hidden = !this.podeAcessarAba(aba);
            sec.classList?.toggle("active", !sec.hidden && aba === this.abaAtual);
        });
    }

    private obterTipoPainel(func: Funcionario | null): TipoPerfil {
        if (!func) return "COLABORADOR";
        if (func.ehDono()) return "DONO";
        if (func.ehGerente()) return "GERENTE";
        const podeCaixa = func.temAcessoModulo(ModuloSistema.CAIXA);
        const podeEstoque = func.temAcessoModulo(ModuloSistema.ESTOQUE);
        const podeCompras = func.temAcessoModulo(ModuloSistema.COMPRAS);
        if (podeCaixa && !podeEstoque && !podeCompras) return "CAIXA";
        if ((podeEstoque || podeCompras) && !podeCaixa) return "ESTOQUISTA";
        return "COLABORADOR";
    }

    private renderizarCabecalhoPagina(): void {
        const logado = this.sistema.getFuncionarioLogado();
        if (!logado) return;
        const perfil = this.perfis[this.obterTipoPainel(logado)];
        const info = this.abaAtual === "dashboard" ? perfil.inicio : this.titulosAbas[this.abaAtual] ?? perfil.inicio;
        this.definirTexto("pagina-titulo", info.titulo);
        this.definirTexto("pagina-subtitulo", info.subtitulo);
    }

    private configurarEventosTopo(): void {
        const selectOperador = this.el<HTMLSelectElement>("select-operador-ativo");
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
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        this.el("btn-resetar-dados")?.addEventListener("click", () => {
            if (!window.confirm("Restaurar a demonstração? Cadastros, vendas e compras salvos neste navegador serão substituídos e você voltará à tela de entrada.")) return;
            const anteriores = [this.carrinhoVenda, this.pagamentosVenda, this.itensNovaCompra] as const;
            this.carrinhoVenda = [];
            this.pagamentosVenda = [];
            this.itensNovaCompra = [];
            try {
                this.sistema.resetarDadosParaPadrao();
                this.sair();
                this.exibirNotificacao("Demonstração restaurada. Escolha um perfil para entrar.");
            } catch (e: any) {
                [this.carrinhoVenda, this.pagamentosVenda, this.itensNovaCompra] = anteriores;
                this.renderizarTudo();
                this.exibirNotificacao(e.message, "erro");
            }
        });
    }

    // ==================== PDV / CAIXA ====================

    private adicionarAoCarrinho(codigoBarras: string, qtd: number): void {
        const sessao = this.sistema.obterSessaoSelecionada();
        if (!sessao) throw new Error("Abra uma sessão antes de adicionar itens.");
        this.sistema.verificarAcessoCaixa(sessao.getIdSessao());
        if (!codigoBarras) throw new Error("Selecione um produto.");
        if (!(qtd > 0)) throw new Error("Informe uma quantidade válida.");
        const produto = this.sistema.buscarProdutoPorCodigo(codigoBarras);
        if (!produto.estaAtivo()) throw new Error("Produto removido do catálogo.");
        if (produto.estaVencido()) throw new Error("Produto vencido. Não pode ser adicionado à venda.");
        const existente = this.carrinhoVenda.find((i) => i.codigoBarras === codigoBarras);
        const qtdTotal = (existente ? existente.qtdVenda : 0) + qtd;
        if (qtdTotal > produto.getQtdEstoque()) {
            throw new Error(`Estoque insuficiente para "${produto.getDescricaoProduto()}". Disponível: ${produto.getQtdEstoque()}.`);
        }
        if (existente) existente.qtdVenda = Number(qtdTotal.toFixed(3));
        else this.carrinhoVenda.push({ codigoBarras, qtdVenda: qtd });
        this.atualizarSugestaoValorPagamento();
        this.renderizarPDV();
    }

    private configurarEventosPDV(): void {
        this.el("form-novo-caixa")?.addEventListener("submit", evento => {
            evento.preventDefault();
            try {
                const numero = this.el<HTMLInputElement>("novo-caixa-numero")!;
                const caixa = this.sistema.cadastrarCaixa(Number(numero.value));
                numero.value = "";
                this.exibirNotificacao(`Caixa #${caixa.getNumeroCaixa()} cadastrado e disponível para abertura.`);
            } catch (erro: any) { this.exibirNotificacao(erro.message, "erro"); }
        });

        this.el("tbody-caixas")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-manutencao]");
            if (!botao) return;
            try {
                const entrar = botao.dataset.entrar === "1";
                const caixa = this.sistema.alterarManutencaoCaixa(Number(botao.dataset.manutencao), entrar);
                this.exibirNotificacao(entrar ? `Caixa #${caixa.getNumeroCaixa()} em manutenção. Ele não aparece para abertura até ser liberado.` : `Caixa #${caixa.getNumeroCaixa()} liberado e disponível para abertura.`);
            } catch (erro: any) { this.exibirNotificacao(erro.message, "erro"); }
        });

        this.el("pdv-sessao-id")?.addEventListener("change", () => {
            const anteriores = [this.carrinhoVenda, this.pagamentosVenda] as const;
            this.carrinhoVenda = []; this.pagamentosVenda = [];
            try {
                this.sistema.selecionarSessaoCaixa(Number(this.el<HTMLSelectElement>("pdv-sessao-id")!.value));
                this.exibirNotificacao("Caixa da venda selecionado. Itens e pagamentos foram limpos para não lançar no caixa errado.");
            } catch (erro: any) {
                [this.carrinhoVenda, this.pagamentosVenda] = anteriores;
                this.exibirNotificacao(erro.message, "erro"); this.renderizarPDV();
            }
        });

        this.el<HTMLFormElement>("form-abrir-sessao")?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const idCaixa = Number(this.el<HTMLSelectElement>("sessao-caixa-id")!.value);
                const valorInicial = Number(this.el<HTMLInputElement>("sessao-valor-inicial")!.value);
                const operador = this.sistema.getFuncionarioLogado();
                if (!operador) throw new Error("Entre no sistema para abrir um caixa.");
                const sessao = this.sistema.abrirSessaoCaixa(idCaixa, operador.getIdFuncionario(), valorInicial);
                this.fecharDrawers();
                this.vistaPdv = "vender";
                this.renderizarVistasPdv();
                this.exibirNotificacao(`Caixa #${sessao.getCaixa().getNumeroCaixa()} aberto (sessão #${sessao.getIdSessao()}). Boas vendas!`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        this.el("sessao-valor-conferido")?.addEventListener("input", () => this.atualizarPreviaFechamento());

        this.el("btn-fechar-sessao-atual")?.addEventListener("click", () => {
            try {
                const sessao = this.sistema.obterSessaoSelecionada();
                if (!sessao) throw new Error("Não há sessão aberta no momento.");
                const inputConferido = this.el<HTMLInputElement>("sessao-valor-conferido");
                const valorConferido = inputConferido && inputConferido.value.trim() !== "" ? Number(inputConferido.value) : undefined;
                this.sistema.fecharSessaoCaixa(sessao.getIdSessao(), valorConferido);
                if (inputConferido) inputConferido.value = "";
                this.fecharDrawers();
                this.vistaPdv = "caixas";
                this.renderizarVistasPdv();
                this.exibirNotificacao(`Sessão #${sessao.getIdSessao()} do Caixa #${sessao.getCaixa().getNumeroCaixa()} fechada.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        this.el<HTMLFormElement>("form-add-item-venda")?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const codigoBarras = this.el<HTMLSelectElement>("venda-produto-codigo")!.value;
                const qtd = Number(this.el<HTMLInputElement>("venda-produto-qtd")!.value);
                this.adicionarAoCarrinho(codigoBarras, qtd);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        // Grade de produtos (toque) e busca por código/nome (leitor de código de barras envia Enter).
        this.el("pdv-produtos")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-add-produto]");
            if (!botao?.dataset.addProduto) return;
            try { this.adicionarAoCarrinho(botao.dataset.addProduto, 1); }
            catch (e: any) { this.exibirNotificacao(e.message, "erro"); }
        });
        this.el("pdv-categorias")?.addEventListener("click", evento => {
            const chip = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-cat]");
            if (!chip) return;
            this.categoriaPdv = chip.dataset.cat ? Number(chip.dataset.cat) : null;
            this.renderizarProdutosPdv();
        });
        const busca = this.el<HTMLInputElement>("pdv-busca");
        busca?.addEventListener("input", () => { this.buscaPdv = busca.value; this.renderizarProdutosPdv(); });
        busca?.addEventListener("keydown", (evento: KeyboardEvent) => {
            if (evento.key !== "Enter") return;
            evento.preventDefault();
            const termo = busca.value.trim();
            if (!termo) return;
            const exato = this.sistema.listarProdutos().find(p => p.getCodigoBarras() === termo);
            const candidatos = exato ? [exato] : this.produtosFiltradosPdv();
            if (candidatos.length !== 1) {
                this.exibirNotificacao(candidatos.length === 0 ? "Nenhum produto com esse código ou nome." : "Mais de um produto encontrado. Toque no produto certo.", "erro");
                return;
            }
            try {
                this.adicionarAoCarrinho(candidatos[0]!.getCodigoBarras(), 1);
                busca.value = ""; this.buscaPdv = ""; this.renderizarProdutosPdv();
            } catch (e: any) { this.exibirNotificacao(e.message, "erro"); }
        });

        this.el("tbody-carrinho-venda")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-cart]");
            if (!botao) return;
            const idx = Number(botao.dataset.idx);
            const item = this.carrinhoVenda[idx];
            if (!item) return;
            try {
                if (botao.dataset.cart === "mais") this.adicionarAoCarrinho(item.codigoBarras, 1);
                else {
                    if (botao.dataset.cart === "menos" && item.qtdVenda > 1) item.qtdVenda -= 1;
                    else this.carrinhoVenda.splice(idx, 1);
                    this.atualizarSugestaoValorPagamento();
                    this.renderizarPDV();
                }
            } catch (e: any) { this.exibirNotificacao(e.message, "erro"); }
        });

        this.el("pdv-formas")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-forma]");
            if (!botao) return;
            this.formaSelecionada = Number(botao.dataset.forma);
            const select = this.el<HTMLSelectElement>("venda-forma-pag");
            if (select) select.value = String(this.formaSelecionada);
            this.atualizarSugestaoValorPagamento();
            this.renderizarPDV();
            this.el<HTMLInputElement>("venda-valor-pag")?.focus();
        });

        this.el("pdv-notas-rapidas")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-valor]");
            if (!botao) return;
            this.lancarPagamento(this.formaSelecionada, Number(botao.dataset.valor));
        });

        this.el<HTMLFormElement>("form-add-pagamento-venda")?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            const idForma = Number(this.el<HTMLSelectElement>("venda-forma-pag")!.value || this.formaSelecionada);
            const valorPago = Number(this.el<HTMLInputElement>("venda-valor-pag")!.value);
            this.lancarPagamento(idForma, valorPago);
        });

        this.el("tbody-pagamentos-venda")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-rem-pag]");
            if (!botao) return;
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
                if (!sessao) throw new Error("Abra uma sessão de caixa antes de finalizar a venda.");
                const selectCliente = this.el<HTMLSelectElement>("venda-cliente-id");
                const idCliente = selectCliente?.value ? Number(selectCliente.value) : undefined;
                const venda = this.sistema.registrarVenda(sessao.getIdSessao(), this.carrinhoVenda, this.pagamentosVenda, idCliente);
                this.carrinhoVenda = [];
                this.pagamentosVenda = [];
                if (selectCliente) selectCliente.value = "";
                this.renderizarTudo();
                this.mostrarRecibo(venda);
                this.exibirNotificacao(
                    `Venda #${venda.getIdVenda()} finalizada no Caixa #${venda.getSessaoCaixa().getCaixa().getNumeroCaixa()} (sessão #${venda.getSessaoCaixa().getIdSessao()}). Total: ${this.formatarMoeda(venda.getValorTotal())}`
                );
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        this.el("btn-nova-venda")?.addEventListener("click", () => { this.fecharRecibo(); this.el<HTMLInputElement>("pdv-busca")?.focus(); });
        this.el("btn-imprimir-recibo")?.addEventListener("click", () => { if (typeof window.print === "function") window.print(); });

        const formNovoCliente = this.el<HTMLFormElement>("form-novo-cliente");
        formNovoCliente?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const nome = this.el<HTMLInputElement>("cli-nome")!.value;
                const cpf = this.el<HTMLInputElement>("cli-cpf")!.value;
                const tel = this.el<HTMLInputElement>("cli-telefone")!.value;
                const novo = this.sistema.cadastrarCliente(nome, tel, cpf);
                formNovoCliente.reset?.();
                this.definirTexto("cli-cpf-dica", "");
                const select = this.el<HTMLSelectElement>("venda-cliente-id");
                if (select) select.value = String(novo.getIdCliente());
                this.fecharDrawers();
                this.exibirNotificacao(`Cliente "${novo.getNomeCliente()}" cadastrado e vinculado à venda.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
    }

    private lancarPagamento(idForma: number, valorPago: number): void {
        try {
            const sessao = this.sistema.obterSessaoSelecionada();
            if (!sessao) throw new Error("Abra uma sessão antes de informar pagamentos.");
            this.sistema.verificarAcessoCaixa(sessao.getIdSessao());
            if (!(valorPago > 0)) throw new Error("Informe um valor de pagamento maior que zero.");
            this.sistema.buscarFormaPagamentoPorId(idForma);
            this.pagamentosVenda.push({ idForma, valorPago: Number(valorPago.toFixed(2)) });
            this.atualizarSugestaoValorPagamento();
            this.renderizarPDV();
        } catch (e: any) {
            this.exibirNotificacao(e.message, "erro");
        }
    }

    private calcularTotalCarrinho(): number {
        return this.carrinhoVenda.reduce((acc, item) => {
            const prod = this.sistema.buscarProdutoPorCodigo(item.codigoBarras);
            return Number((acc + prod.getPrecoVenda() * item.qtdVenda).toFixed(2));
        }, 0);
    }

    private calcularTotalPagamentosCarrinho(): number {
        return this.pagamentosVenda.reduce((acc, p) => Number((acc + p.valorPago).toFixed(2)), 0);
    }

    private atualizarSugestaoValorPagamento(): void {
        const inputValor = this.el<HTMLInputElement>("venda-valor-pag");
        if (!inputValor) return;
        const restante = Math.max(0, this.calcularTotalCarrinho() - this.calcularTotalPagamentosCarrinho());
        inputValor.value = restante > 0 ? restante.toFixed(2) : "";
    }

    private mostrarRecibo(venda: Venda): void {
        const modal = this.el("modal-recibo");
        const conteudo = this.el("recibo-conteudo");
        if (!modal || !conteudo) return;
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
            ${venda.getCliente() ? `<p class="centro">Cliente: ${this.escaparHTML(venda.getCliente()!.getNomeCliente())}</p>` : ""}
            <hr>${itens}<hr>
            <div class="linha total"><span>TOTAL</span><span>${this.formatarMoeda(venda.getValorTotal())}</span></div>
            ${pagamentos}
            <div class="linha"><span>Troco</span><span>${this.formatarMoeda(venda.calcularTroco())}</span></div>
            <hr><p class="centro">Documento sem valor fiscal.<br>Obrigado pela preferência!<br>Sistema gôndola</p>`;
        modal.hidden = false;
        if (this.navegadorReal()) setTimeout(() => this.el("btn-nova-venda")?.focus(), 30);
    }

    private fecharRecibo(): void {
        const modal = this.el("modal-recibo");
        if (modal) modal.hidden = true;
    }

    private atualizarPreviaFechamento(): void {
        const sessao = this.sistema.obterSessaoSelecionada();
        const input = this.el<HTMLInputElement>("sessao-valor-conferido");
        const alvo = this.el("fechamento-diferenca");
        if (!alvo) return;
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

    private produtosFiltradosPdv(): Produto[] {
        const normalizar = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
        const termo = normalizar(this.buscaPdv.trim());
        return this.sistema.listarProdutos().filter(p =>
            (this.categoriaPdv === null || p.getCategoria().getIdCategoria() === this.categoriaPdv) &&
            (!termo || normalizar(`${p.getCodigoBarras()} ${p.getDescricaoProduto()}`).includes(termo)));
    }

    private renderizarProdutosPdv(): void {
        const categorias = this.sistema.listarCategorias().filter(c => this.sistema.listarProdutos().some(p => p.getCategoria().getIdCategoria() === c.getIdCategoria()));
        this.definirHTML("pdv-categorias",
            `<button type="button" class="chip${this.categoriaPdv === null ? " ativo" : ""}" data-cat="">Todos</button>` +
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

    private renderizarVistasPdv(): void {
        for (const b of this.todos<HTMLElement>("[data-pdv-vista]")) this.alternarClasse(b, "ativo", b.dataset?.pdvVista === this.vistaPdv);
        for (const v of this.todos<HTMLElement>(".pdv-vista")) v.hidden = v.dataset?.vista !== this.vistaPdv;
    }

    private renderizarPDV(): void {
        const logado = this.sistema.getFuncionarioLogado();
        const sessaoAberta = this.sistema.obterSessaoSelecionada();
        const contexto = `${logado?.getIdFuncionario() ?? ""}:${sessaoAberta?.getIdSessao() ?? ""}`;
        if (this.contextoCarrinho !== null && contexto !== this.contextoCarrinho) { this.carrinhoVenda = []; this.pagamentosVenda = []; }
        this.contextoCarrinho = contexto;
        this.renderizarVistasPdv();

        const acessiveis = this.sistema.listarSessoesAcessiveis();
        const seletorSessao = this.el<HTMLSelectElement>("pdv-sessao-id");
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
        if (blocoNovoCaixa) blocoNovoCaixa.hidden = !logado?.ehGerente();
        this.todos<HTMLInputElement>("#form-novo-caixa input, #form-novo-caixa button").forEach(el => el.disabled = !logado?.podeOperarCaixa());

        let aviso = "";
        try { this.sistema.verificarAcessoCaixa(sessaoAberta?.getIdSessao()); }
        catch (erro: any) { aviso = erro.message; }
        const painelAcesso = this.el("aviso-acesso-caixa");
        if (painelAcesso) {
            painelAcesso.hidden = !aviso;
            painelAcesso.textContent = aviso || "Selecione uma sessão aberta para a venda ou abra uma sessão em outro caixa disponível.";
        }
        for (const seletor of ["#form-abrir-sessao button", "#form-add-item-venda input", "#form-add-item-venda select", "#form-add-item-venda button", "#form-add-pagamento-venda input", "#form-add-pagamento-venda select", "#form-add-pagamento-venda button", "#form-novo-cliente input", "#form-novo-cliente button", "#btn-finalizar-venda"]) {
            this.todos<HTMLInputElement>(seletor).forEach(elemento => elemento.disabled = !!aviso || (!sessaoAberta && !seletor.startsWith("#form-abrir-sessao") && !seletor.startsWith("#form-novo-cliente")));
        }
        const fechar = this.el<HTMLButtonElement>("btn-fechar-sessao-atual");
        if (fechar) {
            try { this.sistema.verificarAcessoCaixa(sessaoAberta?.getIdSessao(), true); fechar.disabled = !sessaoAberta; }
            catch { fechar.disabled = true; }
        }
        const abrirFechamento = this.el<HTMLButtonElement>("btn-abrir-fechamento");
        if (abrirFechamento) abrirFechamento.disabled = !!fechar?.disabled;

        this.definirEstilo(this.el("painel-abrir-sessao"), "display", "block");
        this.definirEstilo(this.el("painel-sessao-ativa"), "display", sessaoAberta ? "block" : "none");

        const vazio = this.el("pdv-vazio");
        const operacao = this.el("pdv-operacao");
        if (vazio) vazio.hidden = !!sessaoAberta;
        if (operacao) operacao.hidden = !sessaoAberta;
        const vazioTitulo = vazio?.querySelector?.("h2");
        const vazioTexto = vazio?.querySelector?.("p");
        if (vazioTitulo && vazioTexto) {
            const outros = acessiveis.length > 0;
            vazioTitulo.textContent = outros ? "Escolha o caixa desta venda" : "Nenhum caixa aberto para você";
            vazioTexto.textContent = outros
                ? "Há caixas abertos que você pode operar. Escolha um no seletor acima ou abra outro caixa livre."
                : "Abra um caixa livre informando o fundo de troco da gaveta. Depois disso a tela de vendas aparece aqui.";
        }

        const selectCaixa = this.el<HTMLSelectElement>("sessao-caixa-id");
        if (selectCaixa) {
            const anterior = selectCaixa.value;
            const caixasLivres = this.sistema.listarCaixas().filter((c) => c.getStatusCaixa() === StatusCaixa.LIVRE);
            selectCaixa.innerHTML = caixasLivres.length === 0
                ? `<option value="">Nenhum caixa livre</option>`
                : caixasLivres.map((c) => `<option value="${c.getIdCaixa()}">Caixa ${c.getNumeroCaixa()}</option>`).join("");
            if (anterior && caixasLivres.some(c => String(c.getIdCaixa()) === anterior)) selectCaixa.value = anterior;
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
        const selectProdVenda = this.el<HTMLSelectElement>("venda-produto-codigo");
        if (selectProdVenda) {
            const valorAtual = selectProdVenda.value;
            selectProdVenda.innerHTML = this.sistema.listarProdutos()
                .map((p) => `<option value="${this.escaparHTML(p.getCodigoBarras())}">${this.escaparHTML(p.getDescricaoProduto())} — ${this.formatarMoeda(p.getPrecoVenda())} (Est: ${p.getQtdEstoque()} ${this.escaparHTML(p.getUnidadeMedida())})</option>`)
                .join("");
            if (valorAtual) selectProdVenda.value = valorAtual;
        }
        this.renderizarProdutosPdv();

        const selectCliente = this.el<HTMLSelectElement>("venda-cliente-id");
        if (selectCliente) {
            const valCli = selectCliente.value;
            selectCliente.innerHTML = `<option value="">Consumidor não identificado</option>` +
                this.sistema.listarClientes().map((c) => `<option value="${c.getIdCliente()}">${this.escaparHTML(c.getNomeCliente())}</option>`).join("");
            if (valCli) selectCliente.value = valCli;
        }

        const formas = this.sistema.listarFormasPagamento();
        if (!formas.some(f => f.getIdForma() === this.formaSelecionada) && formas[0]) this.formaSelecionada = formas[0].getIdForma();
        const selectFormaPag = this.el<HTMLSelectElement>("venda-forma-pag");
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
        let notas: number[] = [];
        if (falta > 0 && sessaoAberta && !aviso) {
            notas.push(falta);
            if (formaAtual?.permiteTroco()) {
                for (const nota of [5, 10, 20, 50, 100, 200]) {
                    const valor = Math.ceil(falta / nota) * nota;
                    if (valor > falta && !notas.includes(valor)) notas.push(valor);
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
                        <td>${v.getCliente() ? this.escaparHTML(v.getCliente()!.getNomeCliente()) : "Não identificado"}</td>
                        <td>${itensStr}</td>
                        <td>${pagsStr}</td>
                        <td class="num"><strong>${this.formatarMoeda(v.getValorTotal())}</strong></td>
                    </tr>`;
                }).join("");
        }
    }

    private renderizarUltimoFechamento(): void {
        const fechada = this.relatorios.fechamentos()[0]?.sessao;
        const painel = this.el("ultimo-fechamento");
        if (!painel) return;
        painel.hidden = !fechada;
        if (!fechada) return;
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

    private textoDiferenca(diferenca: number): string {
        const classe = diferenca > 0 ? "sobra" : diferenca < 0 ? "falta" : "zero";
        const texto = diferenca === 0 ? "Sem diferença" : `${diferenca > 0 ? "Sobra" : "Falta"} de ${this.formatarMoeda(Math.abs(diferenca))}`;
        return `<span class="diferenca-valor ${classe}">${texto}</span>`;
    }

    private nomeFuncionario(id: number): string {
        try { return this.sistema.buscarFuncionarioPorId(id).getNomeFuncionario(); } catch { return `funcionário #${id}`; }
    }

    private renderizarSessoes(): void {
        const instante = (s: SessaoCaixa) => RelatoriosGerenciais.converterDataHora(s.getDataAbertura())?.getTime() ?? 0;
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
                    <td class="num">${s.estaAberta() ? this.formatarMoeda(s.calcularSaldoEsperado()) : s.getEsperadoNoFechamento() === undefined ? "—" : this.formatarMoeda(s.getEsperadoNoFechamento()!)}</td>
                    <td class="num">${s.getValorConferido() === undefined ? "—" : this.formatarMoeda(s.getValorConferido()!)}</td>
                    <td class="num">${dif === undefined ? "—" : this.textoDiferenca(dif)}</td>
                </tr>`;
            }).join(""));
    }

    // ==================== ESTOQUE ====================

    private configurarEventosEstoque(): void {
        for (const id of ["tbody-alertas-estoque", "tbody-lista-produtos"]) {
            this.el(id)?.addEventListener("click", evento => {
                const alvo = evento.target as HTMLElement;
                const remover = alvo.closest<HTMLButtonElement>("button[data-remover-produto]");
                if (remover?.dataset.removerProduto) {
                    try {
                        this.sistema.verificarAcessoModulo(ModuloSistema.ESTOQUE);
                        if (!window.confirm("Remover este produto do catálogo? O estoque deve estar zerado; o histórico será preservado.")) return;
                        this.sistema.removerProduto(remover.dataset.removerProduto!);
                        this.exibirNotificacao("Produto removido do catálogo. Histórico preservado.");
                    } catch (erro: any) { this.exibirNotificacao(erro.message, "erro"); }
                    return;
                }
                const repor = alvo.closest<HTMLButtonElement>("button[data-repor]");
                if (repor?.dataset.repor) { this.incluirSugestaoNaNota([repor.dataset.repor]); return; }
                const botao = alvo.closest<HTMLButtonElement>("button[data-validade-acao]");
                if (!botao?.dataset?.validadeAcao) return;
                this.prepararAcaoValidade(botao.dataset.codigo!, botao.dataset.validadeAcao!);
            });
        }
        this.el("correcao-validade-produto")?.addEventListener("change", () => {
            this.atualizarValidadeAtual();
            this.el<HTMLInputElement>("correcao-validade-nova")!.value = "";
            this.el<HTMLTextAreaElement>("correcao-validade-motivo")!.value = "";
        });
        this.el("form-corrigir-validade")?.addEventListener("submit", evento => {
            evento.preventDefault();
            try {
                const operador = this.sistema.getFuncionarioLogado();
                if (!operador) throw new Error("Entre no sistema para registrar a correção.");
                const codigo = this.el<HTMLSelectElement>("correcao-validade-produto")!.value;
                const data = this.el<HTMLInputElement>("correcao-validade-nova")!;
                const motivo = this.el<HTMLTextAreaElement>("correcao-validade-motivo")!;
                this.sistema.corrigirValidadeProduto(codigo, data.value, motivo.value, operador.getIdFuncionario());
                data.value = "";
                motivo.value = "";
                this.fecharDrawers();
                this.mostrarSubaba("estoque", "correcoes");
                this.exibirNotificacao("Correção de validade registrada com responsável e motivo.");
            } catch (erro: any) { this.exibirNotificacao(erro.message, "erro"); }
        });
        this.el("busca-produtos")?.addEventListener("input", evento => {
            this.buscaProdutos = (evento.target as HTMLInputElement).value;
            this.renderizarEstoque();
        });
        this.el("filtro-produtos")?.addEventListener("change", evento => {
            this.filtroProdutos = (evento.target as HTMLSelectElement).value;
            this.renderizarEstoque();
        });
        const formCategoria = this.el<HTMLFormElement>("form-nova-categoria");
        formCategoria?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const nome = this.el<HTMLInputElement>("cat-nome")!.value;
                const cat = this.sistema.cadastrarCategoria(nome);
                formCategoria.reset?.();
                this.exibirNotificacao(`Categoria "${cat.getNomeCategoria()}" cadastrada.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        for (const id of ["prod-custo", "prod-preco"]) this.el(id)?.addEventListener("input", () => this.atualizarMargemProduto());

        const formProduto = this.el<HTMLFormElement>("form-novo-produto");
        formProduto?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const valor = (id: string) => this.el<HTMLInputElement>(id)!.value;
                const idFornVal = valor("prod-fornecedor");
                const prod = this.sistema.cadastrarProduto(
                    valor("prod-codigo"), valor("prod-descricao"), Number(valor("prod-preco")), Number(valor("prod-custo")),
                    valor("prod-unidade"), Number(valor("prod-estoque")), Number(valor("prod-minimo")), Number(valor("prod-categoria")),
                    valor("prod-validade") || undefined, idFornVal ? [Number(idFornVal)] : []
                );
                formProduto.reset?.();
                this.fecharDrawers();
                this.exibirNotificacao(`Produto "${prod.getDescricaoProduto()}" cadastrado.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        const formMov = this.el<HTMLFormElement>("form-movimentacao-estoque");
        formMov?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const codigo = this.el<HTMLSelectElement>("mov-produto-codigo")!.value;
                const tipo = this.el<HTMLSelectElement>("mov-tipo")!.value as TipoMovimentacao;
                const qtd = Number(this.el<HTMLInputElement>("mov-qtd")!.value);
                const operador = this.sistema.getFuncionarioLogado();
                if (!operador) throw new Error("Entre no sistema para movimentar o estoque.");
                this.sistema.realizarAjusteEstoque(codigo, tipo, qtd, operador.getIdFuncionario());
                formMov.reset?.();
                this.fecharDrawers();
                this.exibirNotificacao(`Movimentação (${tipo}) registrada por ${operador.getNomeFuncionario()}.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
    }

    private atualizarMargemProduto(): void {
        const custo = Number(this.el<HTMLInputElement>("prod-custo")?.value);
        const preco = Number(this.el<HTMLInputElement>("prod-preco")?.value);
        if (!(preco > 0) || !(custo >= 0)) { this.definirTexto("prod-margem", ""); return; }
        const margem = preco - custo;
        this.definirTexto("prod-margem", `Margem de ${this.formatarPercentual((margem / preco) * 100)} sobre o preço (${this.formatarMoeda(margem)} por unidade).`);
    }

    private botoesValidade(produto: Produto): string {
        const codigo = this.escaparHTML(produto.getCodigoBarras());
        return `<button type="button" class="btn-texto" data-validade-acao="corrigir" data-codigo="${codigo}">Corrigir data</button>` +
            (produto.estaVencido() && produto.getQtdEstoque() > 0 ? ` <button type="button" class="btn btn-perigo btn-pequeno" data-validade-acao="baixa" data-codigo="${codigo}">Dar baixa</button>` : "");
    }

    private atualizarValidadeAtual(): void {
        const select = this.el<HTMLSelectElement>("correcao-validade-produto");
        if (!select?.value) { this.definirTexto("correcao-validade-atual", "Selecione um produto."); return; }
        const produto = this.sistema.buscarProdutoPorCodigo(select.value);
        this.definirTexto("correcao-validade-atual", `Validade atual: ${produto.getDataValidade() || "Não informada"}${produto.estaVencido() ? " — vencido: venda bloqueada." : ""}`);
    }

    private prepararAcaoValidade(codigo: string, acao: string): void {
        if (!this.podeAcessarAba("estoque")) { this.exibirNotificacao("Sem autorização para acessar Estoque.", "erro"); return; }
        document.querySelector?.<HTMLButtonElement>('.nav-btn[data-tab="estoque"]')?.click();
        if (acao === "baixa") {
            const produto = this.sistema.buscarProdutoPorCodigo(codigo);
            this.el<HTMLSelectElement>("mov-produto-codigo")!.value = codigo;
            this.el<HTMLSelectElement>("mov-tipo")!.value = TipoMovimentacao.SAIDA;
            const quantidade = this.el<HTMLInputElement>("mov-qtd")!;
            quantidade.value = String(produto.getQtdEstoque());
            this.abrirDrawer("drawer-movimentacao");
            quantidade.focus?.();
            this.exibirNotificacao("Confira a quantidade e clique em Registrar movimentação para confirmar a baixa.");
            return;
        }
        this.el<HTMLSelectElement>("correcao-validade-produto")!.value = codigo;
        this.atualizarValidadeAtual();
        const data = this.el<HTMLInputElement>("correcao-validade-nova")!;
        data.value = "";
        this.el<HTMLTextAreaElement>("correcao-validade-motivo")!.value = "";
        this.abrirDrawer("drawer-validade");
        data.focus?.();
    }

    private seloValidade(p: Produto): string {
        const dias = RelatoriosGerenciais.diasParaVencer(p);
        if (dias === undefined) return "";
        if (p.estaVencido()) return `<span class="selo badge-danger">Vencido: ${this.escaparHTML(this.formatarDataISO(p.getDataValidade()))}</span>`;
        if (dias <= 7) return `<span class="selo selo-alerta">${dias === 0 ? "Vence hoje" : dias === 1 ? "Vence amanhã" : `Vence em ${dias} dias`}</span>`;
        return "";
    }

    private renderizarEstoque(): void {
        const podeEstoque = this.sistema.getFuncionarioLogado()?.temAcessoModulo(ModuloSistema.ESTOQUE) ?? false;
        const valor = this.relatorios.valorEmEstoque();
        this.definirHTML("estoque-resumo", `
            <div><strong>${valor.produtos}</strong><span>produtos ativos</span></div>
            <div><strong>${valor.unidades.toLocaleString("pt-BR")}</strong><span>unidades</span></div>
            <div><strong>${this.formatarMoeda(valor.custo)}</strong><span>em estoque (custo)</span></div>
            <div><strong>${this.formatarMoeda(valor.venda)}</strong><span>se tudo for vendido</span></div>`);

        const selectCat = this.el<HTMLSelectElement>("prod-categoria");
        if (selectCat) selectCat.innerHTML = this.sistema.listarCategorias().map((c) => `<option value="${c.getIdCategoria()}">${this.escaparHTML(c.getNomeCategoria())}</option>`).join("");
        this.definirHTML("lista-categorias", this.sistema.listarCategorias().map(c => `<span class="chip">${this.escaparHTML(c.getNomeCategoria())}</span>`).join(""));

        const selectForn = this.el<HTMLSelectElement>("prod-fornecedor");
        if (selectForn) {
            selectForn.innerHTML = `<option value="">Sem fornecedor inicial</option>` +
                this.sistema.listarFornecedores().map((f) => `<option value="${f.getIdFornecedor()}">${this.escaparHTML(f.getRazaoSocial())}</option>`).join("");
        }

        const selectMovProd = this.el<HTMLSelectElement>("mov-produto-codigo");
        if (selectMovProd) {
            const anterior = selectMovProd.value;
            selectMovProd.innerHTML = this.sistema.listarProdutos()
                .map((p) => `<option value="${this.escaparHTML(p.getCodigoBarras())}">${this.escaparHTML(p.getDescricaoProduto())} (saldo ${p.getQtdEstoque()} ${this.escaparHTML(p.getUnidadeMedida())})</option>`)
                .join("");
            if (anterior) selectMovProd.value = anterior;
        }

        const selectValidade = this.el<HTMLSelectElement>("correcao-validade-produto");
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
            const normalizar = (texto: string) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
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
                const nomes: Record<string, string> = { ENTRADA: "Entrada", SAIDA: "Saída", AJUSTE: "Ajuste" };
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

    private incluirSugestaoNaNota(codigos?: string[]): void {
        if (!this.podeAcessarAba("compras")) { this.exibirNotificacao("Sem autorização para registrar compras.", "erro"); return; }
        let sugestoes = this.relatorios.sugestaoReposicao().filter(s => s.idFornecedor !== undefined);
        if (codigos) sugestoes = sugestoes.filter(s => codigos.includes(s.produto.getCodigoBarras()));
        if (sugestoes.length === 0) { this.exibirNotificacao("Nenhuma sugestão com fornecedor ativo para incluir.", "erro"); return; }
        const selectForn = this.el<HTMLSelectElement>("compra-fornecedor-id");
        const fornecedorNota = this.itensNovaCompra.length > 0 && selectForn?.value ? Number(selectForn.value) : sugestoes[0]!.idFornecedor!;
        const doFornecedor = sugestoes.filter(s => s.idFornecedor === fornecedorNota);
        if (doFornecedor.length === 0) {
            this.exibirNotificacao("Esse item é de outro fornecedor. Conclua a nota atual ou limpe os itens antes.", "erro");
            return;
        }
        for (const s of doFornecedor) {
            const existente = this.itensNovaCompra.find(i => i.codigoBarras === s.produto.getCodigoBarras());
            if (existente) existente.qtdCompra = s.qtdSugerida;
            else this.itensNovaCompra.push({ codigoBarras: s.produto.getCodigoBarras(), qtdCompra: s.qtdSugerida, custoUnitario: s.custoUnitario });
        }
        if (selectForn) selectForn.value = String(fornecedorNota);
        const outros = sugestoes.length - doFornecedor.length;
        this.renderizarCompras();
        if (this.abaAtual !== "compras") this.irPara("compras");
        this.exibirNotificacao(`${doFornecedor.length} item(ns) de ${doFornecedor[0]!.nomeFornecedor} na nota.${outros > 0 ? ` ${outros} item(ns) de outros fornecedores ficam para outra nota.` : ""}`);
    }

    private configurarEventosCompras(): void {
        this.el("tbody-lista-fornecedores")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-remover-fornecedor]");
            if (!botao) return;
            try {
                this.sistema.verificarAcessoModulo(ModuloSistema.COMPRAS);
                if (!window.confirm("Remover este fornecedor das novas operações? Compras anteriores e vínculos históricos serão preservados.")) return;
                this.sistema.removerFornecedor(Number(botao.dataset.removerFornecedor));
                this.exibirNotificacao("Fornecedor removido. Histórico preservado.");
            } catch (erro: any) { this.exibirNotificacao(erro.message, "erro"); }
        });
        this.el("lista-sugestao-reposicao")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-sugestao]");
            if (botao?.dataset.sugestao) this.incluirSugestaoNaNota([botao.dataset.sugestao]);
        });
        this.el("btn-sugestao-todas")?.addEventListener("click", () => this.incluirSugestaoNaNota());

        this.el("compra-custo")?.addEventListener("input", () => { this.custoCompraEditado = true; });
        this.el("compra-produto-codigo")?.addEventListener("change", () => {
            this.custoCompraEditado = false;
            try {
                const produto = this.sistema.buscarProdutoPorCodigo(this.el<HTMLSelectElement>("compra-produto-codigo")!.value);
                const custo = this.el<HTMLInputElement>("compra-custo");
                if (custo) custo.value = produto.getCustoProduto().toFixed(2);
            } catch { /* nenhum produto selecionado */ }
        });

        const formFornecedor = this.el<HTMLFormElement>("form-novo-fornecedor");
        formFornecedor?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const valor = (id: string) => this.el<HTMLInputElement>(id)!.value;
                const telefones = valor("forn-telefones").split(",").map((t) => t.trim()).filter(Boolean);
                const forn = this.sistema.cadastrarFornecedor(valor("forn-cnpj"), valor("forn-razao"), valor("forn-email"), telefones);
                formFornecedor.reset?.();
                this.definirTexto("forn-cnpj-dica", "");
                this.fecharDrawers();
                this.exibirNotificacao(`Fornecedor "${forn.getRazaoSocial()}" cadastrado.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        this.el<HTMLFormElement>("form-add-item-compra")?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const codigoBarras = this.el<HTMLSelectElement>("compra-produto-codigo")!.value;
                const qtdCompra = Number(this.el<HTMLInputElement>("compra-qtd")!.value);
                const custoUnitario = Number(this.el<HTMLInputElement>("compra-custo")!.value);
                if (!codigoBarras) throw new Error("Selecione um produto.");
                if (qtdCompra <= 0 || custoUnitario < 0) throw new Error("Quantidade e custo unitário devem ser válidos.");
                this.itensNovaCompra.push({ codigoBarras, qtdCompra, custoUnitario });
                this.custoCompraEditado = false;
                this.renderizarCompras();
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        this.el("tbody-itens-nova-compra")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-rem-compra]");
            if (!botao) return;
            this.itensNovaCompra.splice(Number(botao.dataset.remCompra), 1);
            this.renderizarCompras();
        });

        this.el("btn-finalizar-compra")?.addEventListener("click", () => {
            try {
                const idFornecedor = Number(this.el<HTMLSelectElement>("compra-fornecedor-id")!.value);
                const operador = this.sistema.getFuncionarioLogado();
                if (!operador) throw new Error("Entre no sistema para registrar a compra.");
                const compra = this.sistema.registrarCompra(idFornecedor, operador.getIdFuncionario(), this.itensNovaCompra);
                this.itensNovaCompra = [];
                this.renderizarTudo();
                this.exibirNotificacao(`Compra #${compra.getIdCompra()} registrada. Estoque abastecido.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });
    }

    private renderizarCompras(): void {
        const sugestoes = this.relatorios.sugestaoReposicao();
        this.definirHTML("lista-sugestao-reposicao", sugestoes.length === 0
            ? `<p class="dica">Nada abaixo do mínimo. O estoque está em dia.</p>`
            : sugestoes.map(s => `<div class="sugestao-item">
                <div><b>${this.escaparHTML(s.produto.getDescricaoProduto())}</b><small>Saldo ${s.produto.getQtdEstoque()} de mínimo ${s.produto.getEstoqueMinimo()}, ${this.escaparHTML(s.nomeFornecedor)}</small></div>
                <div class="sugestao-qtd"><strong>+${s.qtdSugerida} un.</strong><small>${this.formatarMoeda(s.qtdSugerida * s.custoUnitario)}</small></div>
                <button type="button" class="btn btn-secundario btn-pequeno" data-sugestao="${this.escaparHTML(s.produto.getCodigoBarras())}" ${s.idFornecedor === undefined ? "disabled" : ""}>Incluir</button>
            </div>`).join(""));
        const btnTodas = this.el<HTMLButtonElement>("btn-sugestao-todas");
        if (btnTodas) btnTodas.disabled = sugestoes.length === 0;

        const selectFornCompra = this.el<HTMLSelectElement>("compra-fornecedor-id");
        if (selectFornCompra) {
            const val = selectFornCompra.value;
            selectFornCompra.innerHTML = this.sistema.listarFornecedores()
                .map((f) => `<option value="${f.getIdFornecedor()}">${this.escaparHTML(f.getRazaoSocial())} (${this.escaparHTML(this.formatarDocumento(f.getCnpj()))})</option>`).join("");
            if (val) selectFornCompra.value = val;
        }

        const selectProdCompra = this.el<HTMLSelectElement>("compra-produto-codigo");
        if (selectProdCompra) {
            const val = selectProdCompra.value;
            selectProdCompra.innerHTML = this.sistema.listarProdutos()
                .map((p) => `<option value="${this.escaparHTML(p.getCodigoBarras())}">${this.escaparHTML(p.getDescricaoProduto())} (custo atual ${this.formatarMoeda(p.getCustoProduto())})</option>`).join("");
            if (val) selectProdCompra.value = val;
            const custo = this.el<HTMLInputElement>("compra-custo");
            if (custo && !this.custoCompraEditado && selectProdCompra.value) {
                try { custo.value = this.sistema.buscarProdutoPorCodigo(selectProdCompra.value).getCustoProduto().toFixed(2); } catch { /* sem produto */ }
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

    private linhasRemocoes(tipo: "PRODUTO" | "FORNECEDOR"): string {
        return this.sistema.listarRemocoes().filter(r => r.tipo === tipo).map(r => `<tr><td>${this.escaparHTML(r.descricao)} (${this.escaparHTML(r.referencia)})</td><td>${this.escaparHTML(new Date(r.dataHora).toLocaleString("pt-BR"))}</td><td>${this.escaparHTML(r.nomeFuncionario)} (#${r.idFuncionario})</td></tr>`).join("") || '<tr><td colspan="3" class="empty-msg">Nenhuma remoção registrada.</td></tr>';
    }

    // ==================== GRÁFICOS ====================

    private graficoBarras(pontos: PontoSerie[], opcoes: { destacarUltimo?: boolean; rotuloACada?: number; mostrarValores?: boolean; comLucro?: boolean; largura?: number } = {}): string {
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

    private barrasHorizontais(linhas: LinhaRanking[], valor: (l: LinhaRanking) => string, detalhe?: (l: LinhaRanking) => string): string {
        const max = Math.max(...linhas.map(l => l.valor), 0);
        if (linhas.length === 0 || max === 0) return `<p class="dica">Sem dados no período.</p>`;
        return `<div class="barras-h">${linhas.map(l => `<div class="barra-h-linha">
            <span class="barra-h-nome" title="${this.escaparHTML(l.nome)}">${this.escaparHTML(l.nome)}</span>
            <span class="barra-h-trilho"><span style="width:${Math.round((l.valor / max) * 100)}%"></span></span>
            <span class="barra-h-valor">${valor(l)}${detalhe ? `<small>${detalhe(l)}</small>` : ""}</span>
        </div>`).join("")}</div>`;
    }

    private variacao(atual: number, anterior: number): string {
        if (anterior <= 0) return atual > 0 ? "" : "";
        const pct = ((atual - anterior) / anterior) * 100;
        return `<span class="variacao ${pct >= 0 ? "sobe" : "desce"}">${pct >= 0 ? "+" : "−"}${this.formatarPercentual(Math.abs(pct))}</span>`;
    }

    // ==================== RENDERIZAÇÃO GERAL ====================

    public renderizarTudo(): void {
        this.renderizarEstadoLogin();
        const atualizacao = this.el("login-atualizacao");
        if (atualizacao) atualizacao.hidden = !this.sistema.foiDemoAtualizada?.();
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

    private renderizarPermissoesModulos(): void {
        const formularios: Partial<Record<ModuloSistema, string[]>> = {
            ESTOQUE: ["form-nova-categoria", "form-novo-produto", "form-movimentacao-estoque", "form-corrigir-validade"],
            COMPRAS: ["form-novo-fornecedor", "form-add-item-compra"],
            EQUIPE: ["form-novo-cargo", "form-novo-funcionario"]
        };
        for (const modulo of [ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS, ModuloSistema.EQUIPE]) {
            const permitido = this.sistema.getFuncionarioLogado()?.temAcessoModulo(modulo) ?? false;
            const aviso = this.el(`aviso-acesso-${modulo.toLowerCase()}`);
            if (aviso) { aviso.hidden = permitido; aviso.textContent = `Sem autorização para operar ${this.nomesModulos[modulo]}. Peça liberação à gerência (Equipe, autorizações individuais). As consultas continuam disponíveis.`; }
            for (const id of formularios[modulo]!) {
                this.todos<HTMLInputElement>(`#${id} input, #${id} select, #${id} textarea, #${id} button`).forEach(elemento => elemento.disabled = !permitido);
            }
            if (modulo === ModuloSistema.COMPRAS) {
                const finalizar = this.el<HTMLButtonElement>("btn-finalizar-compra");
                if (finalizar) finalizar.disabled = !permitido;
            }
        }
    }

    private renderizarTopo(): void {
        const selectOperador = this.el<HTMLSelectElement>("select-operador-ativo");
        const funcionarios = this.sistema.listarFuncionarios();
        const logado = this.sistema.getFuncionarioLogado();
        if (selectOperador) {
            selectOperador.innerHTML = funcionarios.map((f) => `<option value="${f.getIdFuncionario()}" ${logado?.getIdFuncionario() === f.getIdFuncionario() ? "selected" : ""}>${this.escaparHTML(f.getNomeFuncionario())} (ID #${f.getIdFuncionario()})</option>`).join("");
        }
        if (!logado) return;

        const tipo = this.obterTipoPainel(logado);
        const perfil = this.perfis[tipo];
        const shell = this.el("app-shell");
        if (shell?.dataset) shell.dataset.perfil = tipo;
        this.definirTexto("titulo-painel-topo", perfil.titulo);
        this.definirTexto("subtitulo-painel-topo", perfil.subtitulo);
        for (const aba of ["dashboard", "pdv", "estoque", "compras"]) {
            const rotulo = perfil.nav[aba];
            if (rotulo) this.definirTexto(`nav-label-${aba}`, rotulo);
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

    private renderizarConta(): void {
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
        const origens: Record<string, string> = { Gerente: logado?.ehDono() ? "Acesso total (dono)" : "Acesso total (gerente)", Cargo: "Liberado pelo cargo", Individual: "Liberação individual" };
        this.definirHTML("painel-permissoes-usuario", resumoPerms.map((p) => `<div class="perm-card ${p.permitido ? "permitido" : "bloqueado"}">
            <h4>${this.escaparHTML(p.nome)}</h4>
            ${p.permitido ? `<span class="selo selo-ok">${this.escaparHTML(origens[p.origem] ?? p.origem)}</span>` : `<span class="selo selo-neutro">Sem acesso</span>`}
            <p>${this.escaparHTML(p.descricaoAcoes)}</p>
        </div>`).join(""));
    }

    // ==================== PÁGINA INICIAL POR PERFIL ====================

    private linhaVenda(v: Venda): string {
        const formas = v.getPagamentos().map(p => p.getFormaPagamento().getDescricao()).join(" + ");
        return `<div class="lista-status-item"><div><b>Venda #${v.getIdVenda()}</b><small>${this.escaparHTML(this.horaDe(v.getDataHoraVenda()))}, ${v.getItens().length} item(ns), ${this.escaparHTML(formas)}</small></div><span class="direita">${this.formatarMoeda(v.getValorTotal())}</span></div>`;
    }

    private renderizarDashboard(): void {
        const logado = this.sistema.getFuncionarioLogado();
        const tipo = this.obterTipoPainel(logado);
        const abaixoMin = this.sistema.listarProdutosAbaixoDoMinimo();
        const vencidos = this.sistema.listarProdutosVencidos();
        const aVencer = this.relatorios.produtosAVencer(7);
        const painel = this.el("painel-exclusivo-cargo");

        if (painel && logado) {
            if (tipo === "DONO") painel.innerHTML = this.htmlInicioDono();
            else if (tipo === "GERENTE") painel.innerHTML = this.htmlInicioGerente(vencidos.length, abaixoMin.length, aVencer.length);
            else if (tipo === "CAIXA") painel.innerHTML = this.htmlInicioCaixa(logado);
            else if (tipo === "ESTOQUISTA") painel.innerHTML = this.htmlInicioEstoquista(vencidos.length, abaixoMin.length, aVencer.length);
            else painel.innerHTML = this.htmlInicioColaborador(logado);
        } else if (painel) {
            painel.innerHTML = "";
        }

        const podeVerEstoque = !logado || (!logado.ehDono() && (logado.ehGerente() || logado.temAcessoModulo(ModuloSistema.ESTOQUE)));
        const cardAlertas = this.el("card-dashboard-alertas");
        if (cardAlertas) cardAlertas.hidden = !podeVerEstoque;
        this.definirTexto("titulo-alertas", tipo === "ESTOQUISTA" ? "Fila de tarefas" : "Pendências do estoque");
        this.definirHTML("sub-alertas", `<span id="kpi-produtos-vencidos">${vencidos.length} item(ns)</span> vencido(s) com saldo, ${aVencer.length} vencendo em até 7 dias e ${abaixoMin.length} abaixo do mínimo.`);
        this.definirTexto("kpi-produtos-vencidos", `${vencidos.length} item(ns)`);

        const tbodyAlertas = this.el("tbody-alertas-estoque");
        if (tbodyAlertas) {
            const podeCompras = logado?.temAcessoModulo(ModuloSistema.COMPRAS) ?? false;
            const codigosAVencer = new Set(aVencer.map(p => p.getCodigoBarras()));
            const prioridade = (p: Produto) => (p.getQtdEstoque() > 0 && p.estaVencido()) ? 0 : codigosAVencer.has(p.getCodigoBarras()) ? 1 : 2;
            const lista = this.sistema.listarProdutos()
                .filter((p) => p.abaixoDoEstoqueMinimo() || (p.getQtdEstoque() > 0 && p.estaVencido()) || codigosAVencer.has(p.getCodigoBarras()))
                .sort((a, b) => prioridade(a) - prioridade(b));
            const limite = tipo === "GERENTE" && !this.mostrarTodasPendencias ? 5 : lista.length;
            const restantes = lista.length - limite;
            tbodyAlertas.innerHTML = (lista.length === 0
                ? `<tr><td colspan="5" class="empty-msg">Nenhuma pendência. Estoque e validades em dia.</td></tr>`
                : lista.slice(0, limite).map((p) => {
                    const selos: string[] = [];
                    const vencidoComSaldo = p.getQtdEstoque() > 0 && p.estaVencido();
                    if (vencidoComSaldo || codigosAVencer.has(p.getCodigoBarras())) selos.push(this.seloValidade(p));
                    if (p.abaixoDoEstoqueMinimo()) selos.push(`<span class="selo selo-alerta">Abaixo do mínimo</span>`);
                    const acoes: string[] = [];
                    if (p.estaVencido()) acoes.push(this.botoesValidade(p));
                    if (p.abaixoDoEstoqueMinimo() && podeCompras) acoes.push(`<button type="button" class="btn btn-secundario btn-pequeno" data-repor="${this.escaparHTML(p.getCodigoBarras())}">Repor</button>`);
                    if (!vencidoComSaldo && codigosAVencer.has(p.getCodigoBarras())) acoes.push(`<span class="dica">Expor na frente da gôndola</span>`);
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

    private htmlInicioGerente(vencidos: number, abaixoMin: number, aVencer: number): string {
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
                    if (s) return `<div class="lista-status-item"><div><b>Caixa ${c.getNumeroCaixa()}</b><small>${this.escaparHTML(s.getFuncionario().getNomeFuncionario())}, desde ${this.escaparHTML(this.horaDe(s.getDataAbertura()))}</small></div><span class="direita">${this.formatarMoeda(s.calcularTotalVendas())}<br><small>${s.getVendas().length} venda(s)</small></span></div>`;
                    return `<div class="lista-status-item"><div><b>Caixa ${c.getNumeroCaixa()}</b><small>${c.getStatusCaixa() === StatusCaixa.MANUTENCAO ? "Em manutenção" : "Fechado"}</small></div><span class="selo selo-neutro">${c.getStatusCaixa() === StatusCaixa.MANUTENCAO ? "Manutenção" : "Livre"}</span></div>`;
                }).join("")}</div>
            </div>
        </div>`;
    }

    private htmlInicioCaixa(logado: Funcionario): string {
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

    private htmlInicioEstoquista(vencidos: number, abaixoMin: number, aVencer: number): string {
        const ultimasCompras = this.sistema.listarCompras().slice(0, 1)[0];
        return `<h2 class="sr-only">Tarefas do estoque</h2>
        <div class="tarefas">
            <button type="button" class="tarefa ${vencidos ? "perigo" : "ok"}" data-filtro-estoque="vencido"><span class="tarefa-num">${vencidos}</span><span><b>Vencidos com saldo</b><small>${vencidos ? "Dar baixa e registrar a perda" : "Nada vencido na prateleira"}</small></span></button>
            <button type="button" class="tarefa ${aVencer ? "alerta" : "ok"}" data-filtro-estoque="avencer"><span class="tarefa-num">${aVencer}</span><span><b>Vencem em 7 dias</b><small>Priorizar na frente da gôndola</small></span></button>
            <button type="button" class="tarefa ${abaixoMin ? "alerta" : "ok"}" data-ir-aba="compras"><span class="tarefa-num">${abaixoMin}</span><span><b>Abaixo do mínimo</b><small>${abaixoMin ? "Montar a nota de reposição" : "Nada para repor"}</small></span></button>
        </div>
        ${ultimasCompras ? `<p class="dica" style="margin:-6px 0 16px">Última compra: nota #${ultimasCompras.getIdCompra()} de ${this.escaparHTML(ultimasCompras.getFornecedor().getRazaoSocial())}, ${this.escaparHTML(ultimasCompras.getDataCompra())}.</p>` : ""}`;
    }

    private htmlInicioColaborador(logado: Funcionario): string {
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

    private configurarEventosRelatorios(): void {
        this.el("rel-periodos")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-periodo]");
            if (!botao?.dataset.periodo) return;
            this.periodoRelatorio = botao.dataset.periodo as PeriodoRelatorio;
            this.renderizarRelatorios();
        });
        this.el("btn-exportar-csv")?.addEventListener("click", () => {
            if (!this.navegadorReal()) return;
            const csv = this.relatorios.vendasEmCsv(this.relatorios.vendasDoPeriodo(this.periodoRelatorio));
            const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = `vendas-${this.periodoRelatorio}-${new Date().toISOString().slice(0, 10)}.csv`;
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        });
    }

    private renderizarRelatorios(): void {
        const container = this.el("relatorio-conteudo");
        if (!container || !this.sistema.getFuncionarioLogado()?.ehGerente()) return;
        for (const b of this.todos<HTMLElement>("#rel-periodos [data-periodo]")) this.alternarClasse(b, "ativo", b.dataset?.periodo === this.periodoRelatorio);
        const p = this.periodoRelatorio;
        const vendas = this.relatorios.vendasDoPeriodo(p);
        const r = this.relatorios.resumir(vendas);
        const nomePeriodo: Record<PeriodoRelatorio, string> = { hoje: "hoje", "7d": "nos últimos 7 dias", "30d": "nos últimos 30 dias", tudo: "em todo o histórico" };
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

    // ==================== DONO ====================

    private readonly nomesPeriodo: Record<PeriodoRelatorio, string> = { hoje: "hoje", "7d": "nos últimos 7 dias", "30d": "nos últimos 30 dias", tudo: "em todo o histórico" };
    private readonly diasPeriodo: Record<PeriodoRelatorio, number> = { hoje: 1, "7d": 7, "30d": 30, tudo: 30 };

    private valorComSinal(valor: number): string {
        return `<span class="${valor < 0 ? "valor-negativo" : "valor-positivo"}">${this.formatarMoeda(valor)}</span>`;
    }

    private configurarEventosDono(): void {
        for (const id of ["tab-lucro", "tab-desempenho"]) {
            this.el(id)?.addEventListener("click", evento => {
                const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-periodo-dono]");
                if (!botao?.dataset.periodoDono) return;
                this.periodoDono = botao.dataset.periodoDono as PeriodoRelatorio;
                this.renderizarDono();
            });
        }
    }

    private renderizarDono(): void {
        if (!this.sistema.getFuncionarioLogado()?.ehDono()) return;
        for (const b of this.todos<HTMLElement>("[data-periodo-dono]")) this.alternarClasse(b, "ativo", b.dataset?.periodoDono === this.periodoDono);
        this.renderizarLucro();
        this.renderizarDesempenho();
    }

    private htmlInicioDono(): string {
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
        const pct = (v: number) => Math.max(0, (v / fat) * 100);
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

    private renderizarLucro(): void {
        const container = this.el("lucro-conteudo");
        if (!container) return;
        const p = this.periodoDono;
        const vendas = this.relatorios.vendasDoPeriodo(p);
        const r = this.relatorios.resumir(vendas);
        const produtos = this.relatorios.lucroPorProduto(vendas);
        const porLucro = [...produtos].sort((a, b) => b.lucro - a.lucro);
        const categorias = this.relatorios.lucroPorCategoria(vendas);
        const semGiro = this.relatorios.produtosSemGiro(vendas);
        const compras = this.relatorios.comprasDoPeriodo(p);
        const contar = (c: string) => produtos.filter(x => x.classeABC === c);
        const fatClasse = (c: string) => contar(c).reduce((s, x) => s + x.receita, 0);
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
                ${this.barrasHorizontais(categorias, l => this.formatarMoeda(l.valor), l => `margem ${this.formatarPercentual((l as LinhaRanking & { margem: number }).margem)}`)}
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

    private renderizarDesempenho(): void {
        const container = this.el("desempenho-conteudo");
        if (!container) return;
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

    private configurarEventosEquipe(): void {
        this.el("autorizacao-caixa-modulo")?.addEventListener("change", () => this.renderizarEquipe());
        this.el("form-autorizacao-caixa")?.addEventListener("submit", evento => {
            evento.preventDefault();
            try {
                const alvo = Number(this.el<HTMLSelectElement>("autorizacao-caixa-funcionario")!.value);
                const permitir = this.el<HTMLSelectElement>("autorizacao-caixa-acao")!.value === "conceder";
                const motivo = this.el<HTMLInputElement>("autorizacao-caixa-motivo")!;
                const modulo = (this.el<HTMLSelectElement>("autorizacao-caixa-modulo")?.value || ModuloSistema.CAIXA) as ModuloSistema;
                this.sistema.alterarAutorizacao(alvo, modulo, permitir, motivo.value);
                motivo.value = "";
                this.exibirNotificacao(`Autorização para ${this.nomesModulos[modulo]} ${permitir ? "concedida" : "revogada"} e registrada.`);
            } catch (erro: any) { this.exibirNotificacao(erro.message, "erro"); }
        });
        const formCargo = this.el<HTMLFormElement>("form-novo-cargo");
        formCargo?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const nome = this.el<HTMLInputElement>("cargo-nome")!.value;
                const salario = Number(this.el<HTMLInputElement>("cargo-salario")!.value);
                const permissoes = this.todos<HTMLInputElement>('input[name="cargo-permissoes"]:checked').map(input => input.value as ModuloSistema);
                const cargo = this.sistema.cadastrarCargo(nome, salario, permissoes);
                formCargo.reset?.();
                this.fecharDrawers();
                this.exibirNotificacao(`Cargo "${cargo.getNomeCargo()}" cadastrado.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        const formFuncionario = this.el<HTMLFormElement>("form-novo-funcionario");
        formFuncionario?.addEventListener("submit", (ev) => {
            ev.preventDefault();
            try {
                const valor = (id: string) => this.el<HTMLInputElement>(id)!.value;
                const telefones = valor("func-telefones").split(",").map((t) => t.trim()).filter(Boolean);
                const func = this.sistema.cadastrarFuncionario(valor("func-cpf"), valor("func-nome"), valor("func-senha"), valor("func-admissao"), Number(valor("func-cargo")), telefones);
                formFuncionario.reset?.();
                this.definirTexto("func-cpf-dica", "");
                this.fecharDrawers();
                this.exibirNotificacao(`Funcionário "${func.getNomeFuncionario()}" cadastrado. Ele já pode entrar com CPF e senha.`);
            } catch (e: any) {
                this.exibirNotificacao(e.message, "erro");
            }
        });

        this.el("tbody-lista-funcionarios")?.addEventListener("click", evento => {
            const botao = (evento.target as HTMLElement).closest?.<HTMLButtonElement>("button[data-demitir]");
            if (botao?.dataset.demitir) this.prepararDemissao(Number(botao.dataset.demitir));
        });
        this.el("form-demissao")?.addEventListener("submit", evento => {
            evento.preventDefault();
            try {
                const id = Number(this.el<HTMLInputElement>("demissao-funcionario-id")!.value);
                const alvo = this.sistema.buscarFuncionarioPorId(id);
                if (!window.confirm(`Confirmar a demissão de ${alvo.getNomeFuncionario()}? O acesso dele(a) será bloqueado imediatamente.`)) return;
                const motivo = this.el<HTMLTextAreaElement>("demissao-motivo")!;
                const data = this.el<HTMLInputElement>("demissao-data")!.value;
                this.sistema.demitirFuncionario(id, motivo.value, data || undefined);
                motivo.value = "";
                this.fecharDrawers();
                this.exibirNotificacao(`${alvo.getNomeFuncionario()} foi desligado(a). O histórico foi preservado.`);
            } catch (erro: any) { this.exibirNotificacao(erro.message, "erro"); }
        });

        const selectRastreio = this.el<HTMLSelectElement>("select-rastreio-funcionario");
        selectRastreio?.addEventListener("change", () => {
            this.funcionarioRastreioId = Number(selectRastreio.value);
            this.renderizarRastreabilidade();
        });
    }

    /** Espelha as regras do serviço para mostrar o botão Demitir só quando a ação é permitida. */
    private podeDemitir(f: Funcionario): boolean {
        const logado = this.sistema.getFuncionarioLogado();
        if (!logado?.ehGerente() || f.getIdFuncionario() === logado.getIdFuncionario() || f.ehDono()) return false;
        const existeDono = this.sistema.listarFuncionarios().some(x => x.ehDono());
        return !f.ehGerente() || !existeDono || logado.ehDono();
    }

    private prepararDemissao(id: number): void {
        try {
            const alvo = this.sistema.buscarFuncionarioPorId(id);
            const vendas = this.sistema.listarVendas().filter(v => v.getOperadorVenda().getIdFuncionario() === id).length;
            const sessao = this.sistema.listarSessoesCaixa().find(s => s.estaAberta() && s.getFuncionario().getIdFuncionario() === id);
            this.definirHTML("demissao-resumo", `<span class="avatar">${this.escaparHTML(this.obterIniciais(alvo.getNomeFuncionario()))}</span>
                <div><b>${this.escaparHTML(alvo.getNomeFuncionario())}</b><small>${this.escaparHTML(alvo.getCargo().getNomeCargo())}, admitido(a) em ${this.escaparHTML(this.formatarDataISO(alvo.getDataAdmissao()))}. ${vendas} venda(s) no histórico.</small></div>`);
            const id_ = this.el<HTMLInputElement>("demissao-funcionario-id");
            if (id_) id_.value = String(id);
            const data = this.el<HTMLInputElement>("demissao-data");
            const hoje = new Date();
            if (data) data.value = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
            const confirmar = this.el<HTMLButtonElement>("btn-confirmar-demissao");
            if (confirmar) confirmar.disabled = !!sessao;
            if (sessao) this.exibirNotificacao(`${alvo.getNomeFuncionario()} está com o Caixa #${sessao.getCaixa().getNumeroCaixa()} aberto. Feche essa sessão antes de demitir.`, "erro");
            this.abrirDrawer("drawer-demissao");
        } catch (erro: any) { this.exibirNotificacao(erro.message, "erro"); }
    }

    private renderizarEquipe(): void {
        const gerente = this.sistema.getFuncionarioLogado()?.ehGerente() ?? false;
        const modulo = (this.el<HTMLSelectElement>("autorizacao-caixa-modulo")?.value || ModuloSistema.CAIXA) as ModuloSistema;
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
        const salvar = this.el<HTMLButtonElement>("btn-salvar-autorizacao-caixa");
        if (salvar) salvar.disabled = !gerente;
        const selectAlvo = this.el<HTMLSelectElement>("autorizacao-caixa-funcionario");
        if (selectAlvo) {
            const anterior = selectAlvo.value;
            selectAlvo.innerHTML = '<option value="">Selecione um funcionário</option>' + funcionarios.filter(f => !f.ehGerente() && !f.getCargo().permite(modulo)).map(f => `<option value="${f.getIdFuncionario()}">${this.escaparHTML(f.getNomeFuncionario())}, ${this.escaparHTML(f.getCargo().getNomeCargo())} (${f.temAutorizacaoModulo(modulo) ? "já liberado" : "sem acesso"})</option>`).join("");
            selectAlvo.value = anterior;
        }
        this.definirHTML("tbody-autorizacoes-caixa", this.sistema.listarAutorizacoes().map(r => `<tr><td>${this.escaparHTML(new Date(r.dataHora).toLocaleString("pt-BR"))}</td><td>${this.nomesModulos[r.modulo]}</td><td>${this.escaparHTML(r.nomeFuncionario)} (#${r.idFuncionario})</td><td>${r.antes ? "Autorizado" : "Sem autorização"} → ${r.depois ? "Autorizado" : "Sem autorização"}</td><td>${this.escaparHTML(r.nomeGerente)} (#${r.idGerente})</td><td>${this.escaparHTML(r.motivo)}</td></tr>`).join("") || '<tr><td colspan="6" class="empty-msg">Nenhuma autorização registrada.</td></tr>');

        const admissao = this.el<HTMLInputElement>("func-admissao");
        if (admissao && admissao.value === "2026-11-09") {
            const hoje = new Date();
            admissao.value = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
        }
        const selectCargo = this.el<HTMLSelectElement>("func-cargo");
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
        if (blocoDesligados) blocoDesligados.hidden = desligados.length === 0;
        this.definirTexto("resumo-desligados", `Funcionários desligados (${desligados.length})`);
        this.definirHTML("tbody-funcionarios-desligados", desligados.map(f => {
            const d = f.getDesligamento()!;
            return `<tr>
                <td><strong>${this.escaparHTML(f.getNomeFuncionario())}</strong><span class="sub">#${f.getIdFuncionario()}, ${this.escaparHTML(this.formatarDocumento(f.getCpfFuncionario()))}</span></td>
                <td>${this.escaparHTML(f.getCargo().getNomeCargo())}</td>
                <td>${this.escaparHTML(this.formatarDataISO(f.getDataAdmissao()))}</td>
                <td>${this.escaparHTML(this.formatarDataISO(d.dataDesligamento))}</td>
                <td>${this.escaparHTML(d.motivo)}</td>
                <td>${this.escaparHTML(d.nomeResponsavel)}</td>
            </tr>`;
        }).join(""));

        const selectRastreio = this.el<HTMLSelectElement>("select-rastreio-funcionario");
        if (selectRastreio) {
            selectRastreio.innerHTML = this.sistema.listarFuncionarios(true).map((f) => `<option value="${f.getIdFuncionario()}" ${f.getIdFuncionario() === this.funcionarioRastreioId ? "selected" : ""}>${this.escaparHTML(f.getNomeFuncionario())} (${this.escaparHTML(f.getCargo().getNomeCargo())}${f.estaAtivo() ? "" : ", desligado"})</option>`).join("");
        }
        this.renderizarRastreabilidade();
    }

    private renderizarRastreabilidade(): void {
        const container = this.el("painel-rastreabilidade-detalhes");
        if (!container) return;
        try {
            const dados = this.sistema.obterRastreabilidadeFuncionario(this.funcionarioRastreioId);
            const vendas = this.sistema.listarVendas().filter(v => v.getOperadorVenda().getIdFuncionario() === this.funcionarioRastreioId);
            const totalVendas = vendas.reduce((s, v) => s + v.getValorTotal(), 0);
            const lista = (itens: string[], vazio: string) => `<ul>${itens.length ? itens.join("") : `<li>${vazio}</li>`}</ul>`;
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
        } catch {
            container.innerHTML = `<p class="dica">Selecione um funcionário para ver a rastreabilidade.</p>`;
        }
    }
}

