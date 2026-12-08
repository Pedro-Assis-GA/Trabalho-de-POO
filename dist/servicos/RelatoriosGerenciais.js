/**
 * Consultas analíticas somente de leitura sobre o GerenciadorSistema.
 * Separa relatórios (leitura/agregação) das regras de negócio (escrita),
 * na mesma linha das Views SQL previstas para a etapa de banco de dados.
 */
export class RelatoriosGerenciais {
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
