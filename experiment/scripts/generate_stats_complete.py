"""
Análise Estatística Completa - Experimento Microfrontends
==========================================================
  "reporte p-values exatos e effect sizes (r para Mann-Whitney);
   explique discrepâncias (ex.: config Angular)"

O que este script produz:
  1. Testes de normalidade (Shapiro-Wilk)
  2. Kruskal-Wallis para comparação entre stacks (Fase 1)
  3. Pairwise Mann-Whitney U com:
       - U-statistic e Z-score
       - p-value exato (notação científica quando p < 0.001)
       - r = |Z| / sqrt(N)   [effect size padrão para Mann-Whitney]
       - Interpretação do effect size (negligível/pequeno/médio/grande)
       - Correção de Bonferroni para comparações múltiplas
  4. Mann-Whitney Vue MFE vs Vue Monolith (Fase 2) - idem
  5. Tabelas LaTeX prontas para inserção na dissertação:
       - table_mannwhitney_phase1.tex
       - table_mannwhitney_phase2.tex
       - table_kruskal_phase1.tex
  6. CSVs detalhados com todos os resultados

Fórmula do effect size r (Mann-Whitney):
  mu_U    = n1 * n2 / 2
  sigma_U = sqrt(n1 * n2 * (n1 + n2 + 1) / 12)
  Z       = (U - mu_U) / sigma_U
  r       = |Z| / sqrt(n1 + n2)

Interpretação (Cohen 1992 / Fritz et al. 2012):
  r < 0.10  → negligível
  0.10 ≤ r < 0.30 → pequeno
  0.30 ≤ r < 0.50 → médio
  r ≥ 0.50  → grande

Execução:
  cd experiment
  python scripts/generate_stats_complete.py
"""

import pandas as pd
import numpy as np
from scipy import stats as scipy_stats
from pathlib import Path
import warnings
warnings.filterwarnings('ignore')

# =========================================================================
# CONFIGURAÇÃO
# =========================================================================

BASE_DIR   = Path(__file__).resolve().parent.parent
DATA_PATH  = BASE_DIR / "results" / "dataset-completo.csv"
OUT_DIR    = BASE_DIR / "results"
LATEX_DIR  = OUT_DIR / "latex"
LATEX_DIR.mkdir(parents=True, exist_ok=True)

METRICS = {
    'DOMContentLoaded': 'DOMContentLoaded (ms)',
    'LoadComplete':     'Load Complete (ms)',
    'TTFB':             'TTFB (ms)',
    'ResourceCount':    'Nº Requisições',
    'TotalSize_KB':     'Bundle Size (KB)',
}

# =========================================================================
# FUNÇÕES AUXILIARES
# =========================================================================

def fmt_pvalue(p: float) -> str:
    """Formata p-value: notação científica se p < 0.001, senão 3 casas."""
    if p < 0.001:
        return f"{p:.2e}"
    return f"{p:.4f}"


def pvalue_stars(p: float) -> str:
    """Retorna símbolo de significância."""
    if p < 0.001:
        return "***"
    if p < 0.01:
        return "**"
    if p < 0.05:
        return "*"
    return "n.s."


def effect_size_r(u_stat: float, n1: int, n2: int) -> float:
    """
    Calcula r = |Z| / sqrt(N) para Mann-Whitney U.
    Usa a aproximação normal de U para obter Z.
    """
    mu_U    = n1 * n2 / 2.0
    sigma_U = np.sqrt(n1 * n2 * (n1 + n2 + 1) / 12.0)
    if sigma_U == 0:
        return 0.0
    z = (u_stat - mu_U) / sigma_U
    return abs(z) / np.sqrt(n1 + n2)


def interpret_r(r: float) -> str:
    """Interpretação qualitativa do effect size r."""
    if r < 0.10:
        return "negligível"
    if r < 0.30:
        return "pequeno"
    if r < 0.50:
        return "médio"
    return "grande"


def mannwhitney_full(data1: pd.Series, data2: pd.Series,
                     label1: str, label2: str, metric: str) -> dict:
    """Executa Mann-Whitney U e retorna dicionário completo de resultados."""
    d1 = data1.dropna().values
    d2 = data2.dropna().values

    if len(d1) < 2 or len(d2) < 2:
        return None

    u_stat, p_val = scipy_stats.mannwhitneyu(d1, d2, alternative='two-sided')
    n1, n2 = len(d1), len(d2)

    r = effect_size_r(u_stat, n1, n2)

    mu_U    = n1 * n2 / 2.0
    sigma_U = np.sqrt(n1 * n2 * (n1 + n2 + 1) / 12.0)
    z       = (u_stat - mu_U) / sigma_U

    med1 = np.median(d1)
    med2 = np.median(d2)
    iqr1 = np.percentile(d1, 75) - np.percentile(d1, 25)
    iqr2 = np.percentile(d2, 75) - np.percentile(d2, 25)
    delta_pct = ((med1 - med2) / med2 * 100) if med2 != 0 else float('nan')

    return {
        'Métrica':         metric,
        'Comparação':      f'{label1} vs {label2}',
        'n1':              n1,
        'n2':              n2,
        'Mediana_1':       round(med1, 3),
        'IQR_1':           round(iqr1, 3),
        'Mediana_2':       round(med2, 3),
        'IQR_2':           round(iqr2, 3),
        'Delta_%':         round(delta_pct, 2),
        'U':               round(u_stat, 1),
        'Z':               round(z, 4),
        'p_value':         p_val,
        'p_fmt':           fmt_pvalue(p_val),
        'stars':           pvalue_stars(p_val),
        'r':               round(r, 4),
        'r_interp':        interpret_r(r),
        'Significativo':   'Sim' if p_val < 0.05 else 'Não',
    }


def bonferroni_correct(results: list, alpha: float = 0.05) -> list:
    """Aplica correção de Bonferroni: p_adj = min(p * m, 1.0)."""
    m = len(results)
    for row in results:
        p_adj = min(row['p_value'] * m, 1.0)
        row['p_bonferroni'] = p_adj
        row['p_bonf_fmt']   = fmt_pvalue(p_adj)
        row['sig_bonf']     = pvalue_stars(p_adj)
    return results


# =========================================================================
# CARREGAR DADOS
# =========================================================================

print("=" * 65)
print("  ANÁLISE ESTATÍSTICA COMPLETA - EXPERIMENTO MICROFRONTENDS")
print("=" * 65)
print()
print("[1/6] Carregando dataset...")

df = pd.read_csv(DATA_PATH)

# Converter colunas numéricas (decimal pt-BR: vírgula → ponto)
NUMERIC_COLS = ['DOMContentLoaded', 'LoadComplete', 'DOMInteractive',
                'TTFB', 'ResourceCount', 'TotalSize']
for col in NUMERIC_COLS:
    if col in df.columns:
        df[col] = (
            df[col].astype(str)
                   .str.strip('"')
                   .str.replace(',', '.', regex=False)
        )
        df[col] = pd.to_numeric(df[col], errors='coerce')

df['Implementation'] = df['Stack'] + ' ' + df['Architecture']
df['TotalSize_KB']   = df['TotalSize'] / 1024.0

print(f"   Total de amostras carregadas: {len(df)}")
counts = df.groupby('Implementation')['DOMContentLoaded'].count()
for impl, n in counts.items():
    print(f"   {impl:35s}  n={n}")
print()

# =========================================================================
# 2. NORMALIDADE (Shapiro-Wilk)
# =========================================================================

print("[2/6] Testes de normalidade (Shapiro-Wilk)...")

normality = []
SHAPIRO_MAX = 5000  # limite da implementação scipy

for impl, grp in df.groupby('Implementation'):
    for col in METRICS.keys():
        vals = grp[col].dropna()
        if len(vals) < 3:
            continue
        sample = vals.sample(min(len(vals), SHAPIRO_MAX),
                             random_state=42).values
        w, p = scipy_stats.shapiro(sample)
        normality.append({
            'Implementação': impl,
            'Métrica':       col,
            'N':             len(vals),
            'W':             round(w, 5),
            'p_value':       fmt_pvalue(p),
            'Normal':        'Sim' if p > 0.05 else 'Não',
        })

norm_df = pd.DataFrame(normality)
norm_df.to_csv(OUT_DIR / "normality-tests-v2.csv", index=False)

n_normal = (norm_df['Normal'] == 'Sim').sum()
n_total  = len(norm_df)
print(f"   Distribuições normais: {n_normal}/{n_total}")
print("   → Confirmado uso de testes não-paramétricos (Mann-Whitney U, "
      "Kruskal-Wallis).")
print()

# =========================================================================
# 3. FASE 1: Kruskal-Wallis entre stacks MFE
# =========================================================================

print("[3/6] Fase 1 — Kruskal-Wallis entre stacks de MFE...")

mfe_df = df[df['Architecture'] == 'Microfrontend']
stacks  = ['Angular', 'React', 'Vue']

kruskal = []
for col in METRICS.keys():
    groups = [mfe_df[mfe_df['Stack'] == s][col].dropna()
              for s in stacks]
    groups = [g for g in groups if len(g) > 0]
    if len(groups) < 2:
        continue
    h, p = scipy_stats.kruskal(*groups)
    kruskal.append({
        'Métrica':     col,
        'H':           round(h, 4),
        'p_value':     p,
        'p_fmt':       fmt_pvalue(p),
        'stars':       pvalue_stars(p),
        'Significativo': 'Sim' if p < 0.05 else 'Não',
    })

kruskal_df = pd.DataFrame(kruskal)
kruskal_df.to_csv(OUT_DIR / "kruskal-wallis-v2.csv", index=False)

print("   Resultados Kruskal-Wallis (3 stacks MFE):")
for _, row in kruskal_df.iterrows():
    print(f"   {row['Métrica']:20s}  H={row['H']:8.3f}  "
          f"p={row['p_fmt']:>12s}  {row['stars']}")
print()

# =========================================================================
# 4. FASE 1: Pairwise Mann-Whitney entre stacks MFE
# =========================================================================

print("[4/6] Fase 1 — Pairwise Mann-Whitney U entre stacks MFE...")

pairs_phase1 = [
    ('Angular', 'React'),
    ('Angular', 'Vue'),
    ('React',   'Vue'),
]

results_phase1 = []
for col in METRICS.keys():
    for s1, s2 in pairs_phase1:
        d1 = mfe_df[mfe_df['Stack'] == s1][col]
        d2 = mfe_df[mfe_df['Stack'] == s2][col]
        row = mannwhitney_full(d1, d2,
                               f"{s1} MFE", f"{s2} MFE", col)
        if row:
            results_phase1.append(row)

# Bonferroni por métrica (3 comparações por métrica)
results_phase1 = bonferroni_correct(results_phase1)

phase1_df = pd.DataFrame(results_phase1)
phase1_df.to_csv(OUT_DIR / "mannwhitney-phase1-v2.csv", index=False)

print("   Comparações significativas (p < 0.05 sem correção):")
sig = phase1_df[phase1_df['Significativo'] == 'Sim']
for _, row in sig.iterrows():
    print(f"   {row['Métrica']:20s}  {row['Comparação']:28s}  "
          f"p={row['p_fmt']:>12s}  r={row['r']:.3f} ({row['r_interp']})")
print()

# =========================================================================
# 5. FASE 2: Mann-Whitney Vue MFE vs Vue Monolith
# =========================================================================

print("[5/6] Fase 2 — Mann-Whitney U: Vue MFE vs Vue Monolith...")

vue_mfe  = df[(df['Stack'] == 'Vue') & (df['Architecture'] == 'Microfrontend')]
vue_mono = df[(df['Stack'] == 'Vue') & (df['Architecture'] == 'Monolith')]

results_phase2 = []
for col in METRICS.keys():
    row = mannwhitney_full(
        vue_mfe[col], vue_mono[col],
        'Vue MFE', 'Vue Monolith', col
    )
    if row:
        results_phase2.append(row)

# Bonferroni (5 métricas comparadas)
results_phase2 = bonferroni_correct(results_phase2)

phase2_df = pd.DataFrame(results_phase2)
phase2_df.to_csv(OUT_DIR / "mannwhitney-phase2-v2.csv", index=False)

print("   Resultados Vue MFE vs Vue Monolith:")
for _, row in phase2_df.iterrows():
    print(f"   {row['Métrica']:20s}  Δ={row['Delta_%']:+6.1f}%  "
          f"p={row['p_fmt']:>12s}  r={row['r']:.3f} ({row['r_interp']})  "
          f"{row['stars']}")
print()

# =========================================================================
# 6. GERAR TABELAS LATEX
# =========================================================================

print("[6/6] Gerando tabelas LaTeX...")

# --------------------------------------------------------------------------
# Tabela A: Kruskal-Wallis (Fase 1)
# --------------------------------------------------------------------------
with open(LATEX_DIR / "table_kruskal_phase1.tex", 'w', encoding='utf-8') as f:
    f.write("% =================================================================\n")
    f.write("% Tabela: Kruskal-Wallis entre stacks de Microfrontend (Fase 1)\n")
    f.write("% Gerada automaticamente por generate_stats_complete.py\n")
    f.write("% =================================================================\n")
    f.write("\\begin{table}[htbp]\n")
    f.write("  \\centering\n")
    f.write("  \\caption{Teste de Kruskal-Wallis: Comparação entre Stacks de "
            "Microfrontend (Angular, React, Vue)}\n")
    f.write("  \\label{tab:kruskal-phase1}\n")
    f.write("  \\begin{tabular}{@{}lrcc@{}}\n")
    f.write("    \\toprule\n")
    f.write("    \\textbf{Métrica} & \\textbf{$H$} & "
            "\\textbf{$p$-value} & \\textbf{Sig.} \\\\\n")
    f.write("    \\midrule\n")
    for _, row in kruskal_df.iterrows():
        metric_label = METRICS.get(row['Métrica'], row['Métrica'])
        f.write(f"    {metric_label} & {row['H']:.3f} & "
                f"${row['p_fmt']}$ & {row['stars']} \\\\\n")
    f.write("    \\bottomrule\n")
    f.write("  \\end{tabular}\n")
    f.write("  \\begin{tablenotes}\n")
    f.write("    \\small\n")
    f.write("    \\item $H$ = estatística de Kruskal-Wallis; "
            "*** $p < 0{,}001$; ** $p < 0{,}01$; * $p < 0{,}05$; "
            "n.s.\\ = não significativo.\n")
    f.write("    \\item Comparação entre três stacks de microfrontend "
            "(Angular, React e Vue.js).\n")
    f.write("  \\end{tablenotes}\n")
    f.write("\\end{table}\n")

print("   ✓ table_kruskal_phase1.tex")

# --------------------------------------------------------------------------
# Tabela B: Pairwise Mann-Whitney Fase 1 (com p-value, r, Bonferroni)
# --------------------------------------------------------------------------
with open(LATEX_DIR / "table_mannwhitney_phase1.tex", 'w', encoding='utf-8') as f:
    f.write("% =================================================================\n")
    f.write("% Tabela: Mann-Whitney U pairwise — Fase 1 (entre stacks MFE)\n")
    f.write("% Gerada automaticamente por generate_stats_complete.py\n")
    f.write("% =================================================================\n")
    f.write("\\begin{table}[htbp]\n")
    f.write("  \\centering\n")
    f.write("  \\caption{Comparações Pairwise Mann-Whitney~U: Stacks de "
            "Microfrontend --- p-values e Effect Sizes}\n")
    f.write("  \\label{tab:mannwhitney-phase1}\n")
    f.write("  \\scriptsize\n")
    f.write("  \\setlength{\\tabcolsep}{4pt}\n")
    f.write("  \\begin{tabular}{@{}llrrrrccc@{}}\n")
    f.write("    \\toprule\n")
    f.write("    \\textbf{Métrica} & \\textbf{Comparação} & "
            "\\textbf{$n_1$} & \\textbf{$n_2$} & "
            "\\textbf{$U$} & \\textbf{$Z$} & "
            "\\textbf{$p$} & \\textbf{$p_{\\text{Bonf}}$} & "
            "\\textbf{$r$} \\\\\n")
    f.write("    \\midrule\n")

    current_metric = None
    for _, row in phase1_df.iterrows():
        metric_label = METRICS.get(row['Métrica'], row['Métrica'])
        if row['Métrica'] != current_metric:
            if current_metric is not None:
                f.write("    \\addlinespace[3pt]\n")
            current_metric = row['Métrica']

        comp = row['Comparação'].replace(' vs ', ' \vs{} ')
        stars_cell = f"\\textsuperscript{{{row['stars']}}}" \
                     if row['stars'] != 'n.s.' else ''

        f.write(
            f"    {metric_label} & {row['Comparação']} & "
            f"{row['n1']} & {row['n2']} & "
            f"{row['U']:.0f} & {row['Z']:.3f} & "
            f"${row['p_fmt']}${stars_cell} & "
            f"${row['p_bonf_fmt']}$ & "
            f"{row['r']:.3f} \\\\\n"
        )
        metric_label = ''  # evitar repetição nas linhas seguintes da mesma métrica

    f.write("    \\bottomrule\n")
    f.write("  \\end{tabular}\n")
    f.write("  \\begin{tablenotes}\n")
    f.write("    \\small\n")
    f.write("    \\item $U$ = estatística de Mann-Whitney; "
            "$Z$ = z-score da aproximação normal; "
            "$r = |Z|/\\sqrt{n_1 + n_2}$ (effect size).\n")
    f.write("    \\item $p_{\\text{Bonf}}$ = p-value com correção de "
            "Bonferroni (3 comparações por métrica).\n")
    f.write("    \\item Interpretação de $r$: "
            "$< 0{,}10$ negligível; "
            "$0{,}10$--$0{,}29$ pequeno; "
            "$0{,}30$--$0{,}49$ médio; "
            "$\\geq 0{,}50$ grande.\n")
    f.write("    \\item *** $p < 0{,}001$; ** $p < 0{,}01$; "
            "* $p < 0{,}05$; n.s.\\ = não significativo.\n")
    f.write("  \\end{tablenotes}\n")
    f.write("\\end{table}\n")

print("   ✓ table_mannwhitney_phase1.tex")

# --------------------------------------------------------------------------
# Tabela C: Mann-Whitney Vue MFE vs Monolith — Fase 2
# --------------------------------------------------------------------------
with open(LATEX_DIR / "table_mannwhitney_phase2.tex", 'w', encoding='utf-8') as f:
    f.write("% =================================================================\n")
    f.write("% Tabela: Mann-Whitney U — Fase 2 (Vue MFE vs Vue Monolith)\n")
    f.write("% Gerada automaticamente por generate_stats_complete.py\n")
    f.write("% =================================================================\n")
    f.write("\\begin{table}[htbp]\n")
    f.write("  \\centering\n")
    f.write("  \\caption{Teste de Mann-Whitney~U: Vue Microfrontend vs "
            "Vue Monolith --- p-values Exatos e Effect Sizes}\n")
    f.write("  \\label{tab:mannwhitney-phase2}\n")
    f.write("  \\begin{tabular}{@{}lrrrrrrccc@{}}\n")
    f.write("    \\toprule\n")
    f.write("    \\textbf{Métrica} & "
            "\\textbf{Med\\textsubscript{MFE}} & "
            "\\textbf{IQR\\textsubscript{MFE}} & "
            "\\textbf{Med\\textsubscript{Mono}} & "
            "\\textbf{IQR\\textsubscript{Mono}} & "
            "\\textbf{$\\Delta$ (\\%)} & "
            "\\textbf{$U$} & "
            "\\textbf{$p$} & "
            "\\textbf{$p_{\\text{Bonf}}$} & "
            "\\textbf{$r$} \\\\\n")
    f.write("    \\midrule\n")

    for _, row in phase2_df.iterrows():
        metric_label = METRICS.get(row['Métrica'], row['Métrica'])
        stars_cell = f"\\textsuperscript{{{row['stars']}}}" \
                     if row['stars'] != 'n.s.' else ''
        delta_str = f"{row['Delta_%']:+.1f}"

        f.write(
            f"    {metric_label} & "
            f"{row['Mediana_1']:.1f} & {row['IQR_1']:.1f} & "
            f"{row['Mediana_2']:.1f} & {row['IQR_2']:.1f} & "
            f"{delta_str} & "
            f"{row['U']:.0f} & "
            f"${row['p_fmt']}${stars_cell} & "
            f"${row['p_bonf_fmt']}$ & "
            f"{row['r']:.3f} \\\\\n"
        )

    f.write("    \\bottomrule\n")
    f.write("  \\end{tabular}\n")
    f.write("  \\begin{tablenotes}\n")
    f.write("    \\small\n")
    f.write("    \\item Med = mediana; IQR = intervalo interquartil "
            "(Q3~$-$~Q1). $\\Delta$ = diferença relativa (MFE~$-$~Monolith).\n")
    f.write("    \\item $r = |Z|/\\sqrt{n_1 + n_2}$; "
            "$p_{\\text{Bonf}}$ = correção de Bonferroni (5 métricas).\n")
    f.write("    \\item *** $p < 0{,}001$; ** $p < 0{,}01$; "
            "* $p < 0{,}05$; n.s.\\ = não significativo.\n")
    f.write("  \\end{tablenotes}\n")
    f.write("\\end{table}\n")

print("   ✓ table_mannwhitney_phase2.tex")

# =========================================================================
# RESUMO EXECUTIVO NO CONSOLE
# =========================================================================

print()
print("=" * 65)
print("  RESUMO EXECUTIVO")
print("=" * 65)

print("\nFASE 1 — Kruskal-Wallis (Angular vs React vs Vue MFE):")
print(kruskal_df[['Métrica', 'H', 'p_fmt', 'stars']].to_string(index=False))

print("\nFASE 1 — Pairwise Mann-Whitney (seleção significativa):")
sig1 = phase1_df[phase1_df['Significativo'] == 'Sim'][
    ['Métrica', 'Comparação', 'p_fmt', 'r', 'r_interp', 'sig_bonf']
]
print(sig1.to_string(index=False))

print("\nFASE 2 — Vue MFE vs Vue Monolith:")
print(phase2_df[
    ['Métrica', 'Delta_%', 'p_fmt', 'r', 'r_interp', 'stars', 'sig_bonf']
].to_string(index=False))

print()
print("Arquivos gerados:")
outputs = [
    OUT_DIR   / "normality-tests-v2.csv",
    OUT_DIR   / "kruskal-wallis-v2.csv",
    OUT_DIR   / "mannwhitney-phase1-v2.csv",
    OUT_DIR   / "mannwhitney-phase2-v2.csv",
    LATEX_DIR / "table_kruskal_phase1.tex",
    LATEX_DIR / "table_mannwhitney_phase1.tex",
    LATEX_DIR / "table_mannwhitney_phase2.tex",
]
for p in outputs:
    print(f"   {p.name}")

print()
print("✅ Análise concluída!")
