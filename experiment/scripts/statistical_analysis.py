"""
Análise Estatística Científica - Experimento Microfrontends
Realiza testes de significância e gera tabelas/gráficos LaTeX
"""

import pandas as pd
import numpy as np
from scipy import stats
from pathlib import Path
import matplotlib.pyplot as plt
import seaborn as sns

# Configuração
sns.set_style("whitegrid")
sns.set_palette("colorblind")

# Caminhos
DATA_PATH = Path(__file__).parent.parent / "results" / "dataset-completo.csv"
OUTPUT_PATH = Path(__file__).parent.parent / "results"
LATEX_PATH = OUTPUT_PATH / "latex"
LATEX_PATH.mkdir(parents=True, exist_ok=True)

print("="*60)
print(" ANÁLISE ESTATÍSTICA CIENTÍFICA - TESTES DE SIGNIFICÂNCIA")
print("="*60)
print()

# =========================================================================
# 1. CARREGAR DADOS
# =========================================================================
print("[1/7] Carregando dataset...")
df = pd.read_csv(DATA_PATH)
print(f"   Total de amostras: {len(df)}")
print(f"   Implementações: {df.groupby(['Stack', 'Architecture']).size()}")
print()

# Criar coluna de identificação
df['Implementation'] = df['Stack'] + ' ' + df['Architecture']

# =========================================================================
# 2. ESTATÍSTICAS DESCRITIVAS
# =========================================================================
print("[2/7] Calculando estatísticas descritivas...")

metrics = ['DOMContentLoaded', 'LoadComplete', 'TTFB', 'ResourceCount', 'TotalSize']

stats_summary = []
for impl in df['Implementation'].unique():
    data = df[df['Implementation'] == impl]
    
    for metric in metrics:
        values = data[metric].dropna()
        if len(values) > 0:
            stats_summary.append({
                'Implementation': impl,
                'Metric': metric,
                'N': len(values),
                'Median': np.median(values),
                'IQR': np.percentile(values, 75) - np.percentile(values, 25),
                'Mean': np.mean(values),
                'StdDev': np.std(values, ddof=1),
                'CV': (np.std(values, ddof=1) / np.mean(values)) * 100 if np.mean(values) > 0 else 0,
                'Min': np.min(values),
                'Max': np.max(values)
            })

stats_df = pd.DataFrame(stats_summary)
stats_df.to_csv(OUTPUT_PATH / "descriptive-statistics.csv", index=False)
print("   Estatísticas descritivas salvas!")
print()

# =========================================================================
# 3. TESTES DE NORMALIDADE (Shapiro-Wilk)
# =========================================================================
print("[3/7] Testando normalidade (Shapiro-Wilk)...")

normality_results = []
for impl in df['Implementation'].unique():
    data = df[df['Implementation'] == impl]
    for metric in metrics:
        values = data[metric].dropna()
        if len(values) >= 3 and len(values) <= 5000:  # Shapiro-Wilk limits
            stat, p_value = stats.shapiro(values[:5000])  # Limite de 5000 amostras
            normality_results.append({
                'Implementation': impl,
                'Metric': metric,
                'W-statistic': stat,
                'p-value': p_value,
                'Normal': 'Yes' if p_value > 0.05 else 'No'
            })

normality_df = pd.DataFrame(normality_results)
normality_df.to_csv(OUTPUT_PATH / "normality-tests.csv", index=False)
print("   Resultados de normalidade:")
print(f"   Distribuições normais: {(normality_df['Normal'] == 'Yes').sum()}/{len(normality_df)}")
print("   Conclusão: Usar testes não-paramétricos (Mann-Whitney U, Kruskal-Wallis)")
print()

# =========================================================================
# 4. FASE 1: COMPARAÇÃO ENTRE STACKS MFE (Kruskal-Wallis + Dunn)
# =========================================================================
print("[4/7] Fase 1: Comparando stacks de Microfrontends...")

mfe_data = df[df['Architecture'] == 'Microfrontend']
stacks = ['Angular', 'React', 'Vue']

kruskal_results = []
for metric in metrics:
    groups = [mfe_data[mfe_data['Stack'] == stack][metric].dropna() for stack in stacks]
    groups = [g for g in groups if len(g) > 0]
    
    if len(groups) >= 2:
        h_stat, p_value = stats.kruskal(*groups)
        kruskal_results.append({
            'Metric': metric,
            'H-statistic': h_stat,
            'p-value': p_value,
            'Significant': 'Yes' if p_value < 0.05 else 'No',
            'Interpretation': '***' if p_value < 0.001 else '**' if p_value < 0.01 else '*' if p_value < 0.05 else 'n.s.'
        })

kruskal_df = pd.DataFrame(kruskal_results)
kruskal_df.to_csv(OUTPUT_PATH / "kruskal-wallis-mfe-stacks.csv", index=False)
print("   Kruskal-Wallis entre stacks:")
print(kruskal_df[['Metric', 'p-value', 'Interpretation']].to_string(index=False))
print()

# Comparações par-a-par (Mann-Whitney U)
print("   Comparações pairwise (Mann-Whitney U):")
pairwise_results = []
for metric in metrics:
    for i, stack1 in enumerate(stacks):
        for stack2 in stacks[i+1:]:
            data1 = mfe_data[mfe_data['Stack'] == stack1][metric].dropna()
            data2 = mfe_data[mfe_data['Stack'] == stack2][metric].dropna()
            
            if len(data1) > 0 and len(data2) > 0:
                u_stat, p_value = stats.mannwhitneyu(data1, data2, alternative='two-sided')
                
                # Effect size (rank-biserial correlation)
                effect_size = 1 - (2*u_stat) / (len(data1) * len(data2))
                
                pairwise_results.append({
                    'Metric': metric,
                    'Comparison': f'{stack1} vs {stack2}',
                    'U-statistic': u_stat,
                    'p-value': p_value,
                    'Effect_Size': effect_size,
                    'Significant': 'Yes' if p_value < 0.05 else 'No',
                    'Interpretation': '***' if p_value < 0.001 else '**' if p_value < 0.01 else '*' if p_value < 0.05 else 'n.s.'
                })

pairwise_df = pd.DataFrame(pairwise_results)
pairwise_df.to_csv(OUTPUT_PATH / "pairwise-mannwhitney-mfe.csv", index=False)
print(pairwise_df[pairwise_df['Significant'] == 'Yes'][['Metric', 'Comparison', 'p-value', 'Interpretation']]
      .to_string(index=False))
print()

# =========================================================================
# 5. FASE 2: MFE vs MONOLITH (Mann-Whitney U)
# =========================================================================
print("[5/7] Fase 2: Comparando Vue MFE vs Vue Monolith...")

vue_mfe = df[(df['Stack'] == 'Vue') & (df['Architecture'] == 'Microfrontend')]
vue_mono = df[(df['Stack'] == 'Vue') & (df['Architecture'] == 'Monolith')]

mfe_vs_mono_results = []
for metric in metrics:
    data_mfe = vue_mfe[metric].dropna()
    data_mono = vue_mono[metric].dropna()
    
    if len(data_mfe) > 0 and len(data_mono) > 0:
        u_stat, p_value = stats.mannwhitneyu(data_mfe, data_mono, alternative='two-sided')
        
        # Effect size
        effect_size = 1 - (2*u_stat) / (len(data_mfe) * len(data_mono))
        
        # Percentage difference
        median_mfe = np.median(data_mfe)
        median_mono = np.median(data_mono)
        pct_diff = ((median_mfe - median_mono) / median_mono) * 100
        
        mfe_vs_mono_results.append({
            'Metric': metric,
            'MFE_Median': median_mfe,
            'Mono_Median': median_mono,
            'Difference_%': pct_diff,
            'U-statistic': u_stat,
            'p-value': p_value,
            'Effect_Size': effect_size,
            'Significant': 'Yes' if p_value < 0.05 else 'No',
            'Interpretation': '***' if p_value < 0.001 else '**' if p_value < 0.01 else '*' if p_value < 0.05 else 'n.s.'
        })

mfe_vs_mono_df = pd.DataFrame(mfe_vs_mono_results)
mfe_vs_mono_df.to_csv(OUTPUT_PATH / "mfe-vs-monolith-vue.csv", index=False)
print("   Resultados Vue MFE vs Monolith:")
print(mfe_vs_mono_df[['Metric', 'Difference_%', 'p-value', 'Interpretation']].to_string(index=False))
print()

# =========================================================================
# 6. GERAR TABELAS LATEX
# =========================================================================
print("[6/7] Gerando tabelas LaTeX...")

# Tabela 1: Estatísticas descritivas por implementação
with open(LATEX_PATH / "table-descriptive-stats.tex", 'w', encoding='utf-8') as f:
    f.write("% Tabela: Estatísticas Descritivas por Implementação\n")
    f.write("\\begin{table}[htbp]\n")
    f.write("  \\centering\n")
    f.write("  \\caption{Estatísticas Descritivas das Métricas de Performance por Implementação}\n")
    f.write("  \\label{tab:descriptive-stats}\n")
    f.write("  \\begin{tabular}{@{}lrrrrr@{}}\n")
    f.write("    \\toprule\n")
    f.write("    \\textbf{Implementação} & \\textbf{N} & \\textbf{Mediana} & \\textbf{IQR} & \\textbf{Média} & \\textbf{CV (\\%)} \\\\\n")
    f.write("    \\midrule\n")
    
    # DOMContentLoaded
    f.write("    \\multicolumn{6}{l}{\\textit{DOMContentLoaded (ms)}} \\\\\n")
    dcl_stats = stats_df[stats_df['Metric'] == 'DOMContentLoaded'].sort_values('Median')
    for _, row in dcl_stats.iterrows():
        f.write(f"    {row['Implementation']} & {row['N']} & {row['Median']:.2f} & {row['IQR']:.2f} & {row['Mean']:.2f} & {row['CV']:.2f} \\\\\n")
    
    f.write("    \\addlinespace[4pt]\n")
    
    # LoadComplete
    f.write("    \\multicolumn{6}{l}{\\textit{Load Complete (ms)}} \\\\\n")
    load_stats = stats_df[stats_df['Metric'] == 'LoadComplete'].sort_values('Median')
    for _, row in load_stats.iterrows():
        f.write(f"    {row['Implementation']} & {row['N']} & {row['Median']:.2f} & {row['IQR']:.2f} & {row['Mean']:.2f} & {row['CV']:.2f} \\\\\n")
    
    f.write("    \\bottomrule\n")
    f.write("  \\end{tabular}\n")
    f.write("  \\begin{tablenotes}\n")
    f.write("    \\small\n")
    f.write("    \\item N = número de amostras; IQR = intervalo interquartil; CV = coeficiente de variação.\n")
    f.write("  \\end{tablenotes}\n")
    f.write("\\end{table}\n")

# Tabela 2: Comparação Vue MFE vs Monolith
with open(LATEX_PATH / "table-mfe-vs-monolith.tex", 'w', encoding='utf-8') as f:
    f.write("% Tabela: Comparação Vue MFE vs Monolith\n")
    f.write("\\begin{table}[htbp]\n")
    f.write("  \\centering\n")
    f.write("  \\caption{Comparação Direta: Vue Microfrontend vs Vue Monolith}\n")
    f.write("  \\label{tab:mfe-vs-monolith}\n")
    f.write("  \\begin{tabular}{@{}lrrrcc@{}}\n")
    f.write("    \\toprule\n")
    f.write("    \\textbf{Métrica} & \\textbf{MFE} & \\textbf{Monolith} & \\textbf{$\\Delta$ (\\%)} & \\textbf{$p$-value} & \\textbf{Sig.} \\\\\n")
    f.write("    \\midrule\n")
    
    for _, row in mfe_vs_mono_df.iterrows():
        sig_symbol = row['Interpretation']
        f.write(f"    {row['Metric']} & {row['MFE_Median']:.2f} & {row['Mono_Median']:.2f} & ")
        f.write(f"{row['Difference_%']:+.2f} & {row['p-value']:.4f} & {sig_symbol} \\\\\n")
    
    f.write("    \\bottomrule\n")
    f.write("  \\end{tabular}\n")
    f.write("  \\begin{tablenotes}\n")
    f.write("    \\small\n")
    f.write("    \\item Teste de Mann-Whitney U (bicaudal). Valores representam medianas (ms).\n")
    f.write("    \\item *** $p < 0.001$; ** $p < 0.01$; * $p < 0.05$; n.s. = não significativo.\n")
    f.write("  \\end{tablenotes}\n")
    f.write("\\end{table}\n")

# Tabela 3: Kruskal-Wallis entre stacks
with open(LATEX_PATH / "table-kruskal-wallis.tex", 'w', encoding='utf-8') as f:
    f.write("% Tabela: Teste de Kruskal-Wallis entre Stacks MFE\n")
    f.write("\\begin{table}[htbp]\n")
    f.write("  \\centering\n")
    f.write("  \\caption{Teste de Kruskal-Wallis: Comparação entre Stacks de Microfrontends}\n")
    f.write("  \\label{tab:kruskal-wallis}\n")
    f.write("  \\begin{tabular}{@{}lrcc@{}}\n")
    f.write("    \\toprule\n")
    f.write("    \\textbf{Métrica} & \\textbf{$H$-statistic} & \\textbf{$p$-value} & \\textbf{Sig.} \\\\\n")
    f.write("    \\midrule\n")
    
    for _, row in kruskal_df.iterrows():
        f.write(f"    {row['Metric']} & {row['H-statistic']:.4f} & {row['p-value']:.4f} & {row['Interpretation']} \\\\\n")
    
    f.write("    \\bottomrule\n")
    f.write("  \\end{tabular}\n")
    f.write("  \\begin{tablenotes}\n")
    f.write("    \\small\n")
    f.write("    \\item Comparação entre Angular, React e Vue (implementações de microfrontend).\n")
    f.write("    \\item *** $p < 0.001$; ** $p < 0.01$; * $p < 0.05$; n.s. = não significativo.\n")
    f.write("  \\end{tablenotes}\n")
    f.write("\\end{table}\n")

print("   Tabelas LaTeX geradas em:", LATEX_PATH)
print()

# =========================================================================
# 7. RESUMO EXECUTIVO
# =========================================================================
print("[7/7] Gerando resumo executivo...")

summary = f"""
{'='*60}
RESUMO EXECUTIVO - ANÁLISE ESTATÍSTICA
{'='*60}

VOLUME DE DADOS:
- Total de amostras: {len(df)}
- Angular MFE: {len(df[(df['Stack']=='Angular') & (df['Architecture']=='Microfrontend')])}
- React MFE: {len(df[(df['Stack']=='React') & (df['Architecture']=='Microfrontend')])}
- Vue MFE: {len(df[(df['Stack']=='Vue') & (df['Architecture']=='Microfrontend')])}
- Vue Monolith: {len(df[(df['Stack']=='Vue') & (df['Architecture']=='Monolith')])}

FASE 1 - COMPARAÇÃO ENTRE STACKS:
{kruskal_df.to_string(index=False)}

FASE 2 - MFE vs MONOLITH (Vue):
{mfe_vs_mono_df[['Metric', 'Difference_%', 'p-value', 'Interpretation']].to_string(index=False)}

ARQUIVOS GERADOS:
- {OUTPUT_PATH / 'descriptive-statistics.csv'}
- {OUTPUT_PATH / 'normality-tests.csv'}
- {OUTPUT_PATH / 'kruskal-wallis-mfe-stacks.csv'}
- {OUTPUT_PATH / 'pairwise-mannwhitney-mfe.csv'}
- {OUTPUT_PATH / 'mfe-vs-monolith-vue.csv'}
- {LATEX_PATH / 'table-descriptive-stats.tex'}
- {LATEX_PATH / 'table-mfe-vs-monolith.tex'}
- {LATEX_PATH / 'table-kruskal-wallis.tex'}

{'='*60}
"""

print(summary)

with open(OUTPUT_PATH / "statistical-summary.txt", 'w', encoding='utf-8') as f:
    f.write(summary)

print("\n✅ Análise estatística concluída!")
print(f"   Todos os resultados salvos em: {OUTPUT_PATH}")
