"""
Geração de Violin Plots + Boxplots - Experimento Microfrontends
================================================================

  "Incluir boxplots/violin plots para variabilidade"

Gera figuras combinadas (violin + boxplot interno) para as métricas:
  - DOMContentLoaded (DCL)
  - LoadComplete
  - TTFB (Time to First Byte)
  - ResourceCount (nº de requisições HTTP)
  - TotalSize_KB (tamanho do bundle em KB, escala log)

Saída: experiment/results/figures/*.pdf e *.png

Execução:
  cd experiment
  python scripts/generate_plots.py
"""

import pandas as pd
import numpy as np
import matplotlib
matplotlib.use('Agg')  # backend sem display, seguro para servidores/CI
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.lines import Line2D
import seaborn as sns
from pathlib import Path
import warnings
warnings.filterwarnings('ignore')

# =========================================================================
# CONFIGURAÇÃO
# =========================================================================

BASE_DIR  = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "results" / "dataset-completo.csv"
OUT_DIR   = BASE_DIR / "results" / "figures"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Paleta colorblind-safe (Wong 2011)
COLORS = {
    'Angular Microfrontend': '#0072B2',   # azul
    'React Microfrontend':   '#E69F00',   # laranja/dourado
    'Vue Microfrontend':     '#009E73',   # verde-esmeralda
    'Vue Monolith':          '#CC79A7',   # rosa
}

# Rótulos curtos para os eixos
SHORT_LABELS = {
    'Angular Microfrontend': 'Angular\nMFE',
    'React Microfrontend':   'React\nMFE',
    'Vue Microfrontend':     'Vue\nMFE',
    'Vue Monolith':          'Vue\nMonolith',
}

# Ordem de exibição
ORDER = ['Angular Microfrontend', 'React Microfrontend',
         'Vue Microfrontend', 'Vue Monolith']

# Configuração global do matplotlib
plt.rcParams.update({
    'font.family':        'serif',
    'font.size':          11,
    'axes.titlesize':     12,
    'axes.titleweight':   'bold',
    'axes.labelsize':     11,
    'xtick.labelsize':    10,
    'ytick.labelsize':    10,
    'axes.spines.top':    False,
    'axes.spines.right':  False,
    'figure.dpi':         150,
    'savefig.dpi':        300,
    'savefig.bbox':       'tight',
})

# =========================================================================
# 1. CARREGAR E PREPARAR DADOS
# =========================================================================

print("=" * 60)
print("  GERAÇÃO DE VIOLIN PLOTS - EXPERIMENTO MICROFRONTENDS")
print("=" * 60)
print()
print("[1/3] Carregando dataset...")

df = pd.read_csv(DATA_PATH)

# O CSV exportado com locale pt-BR usa vírgula como separador decimal.
# Como os valores são quoted ("6601,9"), pandas os lê como strings.
# Conversão: substituir ',' por '.' antes de parsear como float.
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

# Coluna de identificação e tamanho em KB
df['Implementation'] = df['Stack'] + ' ' + df['Architecture']
df['TotalSize_KB']   = df['TotalSize'] / 1024.0

n_total = len(df)
print(f"   Amostras carregadas: {n_total}")
for impl, grp in df.groupby('Implementation'):
    valid_dcl = grp['DOMContentLoaded'].dropna()
    print(f"   {impl:30s}  n={len(valid_dcl):>4}  "
          f"DCL mediana={valid_dcl.median():.1f} ms")
print()

# =========================================================================
# 2. FUNÇÃO PRINCIPAL DE PLOT
# =========================================================================

def violin_box_plot(
    data,
    metric,
    ylabel,
    title,
    filename,
    implementations=None,
    log_scale=False,
    cap_percentile=None,
    figsize=(9, 5.5),
):
    """
    Gera violin plot com boxplot interno sobreposto.

    Parâmetros
    ----------
    data             : DataFrame com coluna 'Implementation' e a métrica
    metric           : nome da coluna numérica a plotar
    ylabel           : rótulo do eixo Y
    title            : título do gráfico
    filename         : nome base do arquivo (sem extensão)
    implementations  : lista ordenada das implementações a incluir
                       (None = usa ORDER global)
    log_scale        : se True, aplica escala logarítmica no eixo Y
    cap_percentile   : percentil superior para corte de outliers extremos
                       (None = sem corte; ex.: 99 remove o 1% mais alto)
    figsize          : tamanho da figura em polegadas
    """
    if implementations is None:
        implementations = ORDER

    # Filtra e ordena grupos
    groups       = []
    labels       = []
    colors       = []
    ns           = []

    for impl in implementations:
        subset = data[data['Implementation'] == impl][metric].dropna()
        if len(subset) == 0:
            continue
        if cap_percentile is not None:
            cap_val = np.percentile(subset, cap_percentile)
            subset  = subset[subset <= cap_val]
        groups.append(subset.values)
        labels.append(SHORT_LABELS.get(impl, impl))
        colors.append(COLORS.get(impl, '#999999'))
        ns.append(len(subset))

    if len(groups) == 0:
        print(f"  AVISO: sem dados para '{metric}', pulando.")
        return

    n_groups = len(groups)
    positions = list(range(n_groups))

    fig, ax = plt.subplots(figsize=figsize)

    # --- Violin plot (matplotlib nativo para controle fino) ---
    vp = ax.violinplot(
        groups,
        positions=positions,
        showmedians=False,
        showextrema=False,
        widths=0.7,
    )
    for i, body in enumerate(vp['bodies']):
        body.set_facecolor(colors[i])
        body.set_edgecolor(colors[i])
        body.set_alpha(0.45)
        body.set_linewidth(1.0)

    # --- Boxplot sobreposto (caixas estreitas centradas) ---
    bp = ax.boxplot(
        groups,
        positions=positions,
        widths=0.13,
        patch_artist=True,
        notch=False,
        medianprops=dict(color='black', linewidth=2.2, solid_capstyle='round'),
        boxprops=dict(linewidth=1.0),
        whiskerprops=dict(color='#444444', linewidth=1.0, linestyle='--'),
        capprops=dict(color='#444444', linewidth=1.2),
        flierprops=dict(
            marker='o', markersize=2.5,
            markerfacecolor='#888888', markeredgewidth=0,
            alpha=0.4, linestyle='none'
        ),
        zorder=4,
    )
    for i, patch in enumerate(bp['boxes']):
        patch.set_facecolor(colors[i])
        patch.set_alpha(0.85)
        patch.set_edgecolor('#333333')

    # --- Eixos e formatação ---
    ax.set_xticks(positions)
    ax.set_xticklabels(labels, fontsize=10)
    ax.set_ylabel(ylabel, fontsize=11)
    ax.set_title(title, fontsize=12, fontweight='bold', pad=12)

    if log_scale:
        ax.set_yscale('log')

    ax.yaxis.grid(True, alpha=0.35, linestyle='--', linewidth=0.7, zorder=0)
    ax.set_axisbelow(True)

    # Estatísticas anotadas acima de cada violino (mediana e IQR)
    y_min, y_max = ax.get_ylim()
    y_range = (np.log10(y_max) - np.log10(max(y_min, 1e-6))) if log_scale \
              else (y_max - y_min)

    for i, (vals, n) in enumerate(zip(groups, ns)):
        med   = np.median(vals)
        q1    = np.percentile(vals, 25)
        q3    = np.percentile(vals, 75)
        iqr   = q3 - q1

        # Posição do texto: acima do Q3 + 1.5*IQR (como whisker superior)
        whisker_top = min(q3 + 1.5 * iqr, np.max(vals))
        if log_scale:
            y_text = whisker_top * 1.15
        else:
            y_text = whisker_top + 0.02 * y_range

        ax.text(
            i, y_text,
            f'med={med:.0f}',
            ha='center', va='bottom',
            fontsize=7.5, color='#333333',
            fontstyle='italic',
        )

        # N de amostras abaixo do violino
        ax.text(
            i, y_min,
            f'n={n}',
            ha='center', va='top',
            fontsize=8, color='#666666',
        )

    # Legenda de elementos do gráfico
    legend_elements = [
        mpatches.Patch(facecolor='#cccccc', edgecolor='#555555',
                       alpha=0.7, label='Distribuição (violin)'),
        mpatches.Patch(facecolor='#cccccc', edgecolor='#333333',
                       label='Q1–Q3 (box)'),
        Line2D([0], [0], color='black', linewidth=2.2, label='Mediana'),
        Line2D([0], [0], color='#888888', marker='o', markersize=4,
               linestyle='None', label='Outliers'),
    ]
    ax.legend(handles=legend_elements, fontsize=8,
              loc='upper right', framealpha=0.85)

    plt.tight_layout()

    pdf_path = OUT_DIR / f"{filename}.pdf"
    png_path = OUT_DIR / f"{filename}.png"
    fig.savefig(pdf_path, format='pdf')
    fig.savefig(png_path, format='png')
    plt.close(fig)
    print(f"   ✓ {filename}.pdf  +  .png")


# =========================================================================
# 3. GERAR FIGURAS
# =========================================================================

print("[2/3] Gerando figuras...")
print()

# --- FIGURA 1: DCL — todas as implementações ---
violin_box_plot(
    data=df,
    metric='DOMContentLoaded',
    ylabel='DOMContentLoaded (ms)',
    title='Distribuição do DOMContentLoaded por Implementação',
    filename='fig1_violin_dcl_all',
    cap_percentile=99,
)

# --- FIGURA 2: Load Complete — todas as implementações ---
violin_box_plot(
    data=df,
    metric='LoadComplete',
    ylabel='Load Complete (ms)',
    title='Distribuição do Load Complete por Implementação',
    filename='fig2_violin_loadcomplete_all',
    cap_percentile=99,
)

# --- FIGURA 3: TTFB — todas as implementações ---
violin_box_plot(
    data=df,
    metric='TTFB',
    ylabel='TTFB (ms)',
    title='Distribuição do Time to First Byte (TTFB) por Implementação',
    filename='fig3_violin_ttfb_all',
    cap_percentile=99,
)

# --- FIGURA 4: Nº de Requisições HTTP — todas as implementações ---
violin_box_plot(
    data=df,
    metric='ResourceCount',
    ylabel='Número de Requisições HTTP',
    title='Distribuição do Número de Requisições HTTP por Implementação',
    filename='fig4_violin_resources_all',
)

# --- FIGURA 5: Bundle Size (KB) — escala log (Angular é ~164× maior) ---
violin_box_plot(
    data=df,
    metric='TotalSize_KB',
    ylabel='Tamanho Total dos Recursos (KB, escala log)',
    title='Distribuição do Tamanho de Bundle por Implementação',
    filename='fig5_violin_bundlesize_log',
    log_scale=True,
)

# --- FIGURA 6: FASE 1 — DCL comparação apenas entre stacks MFE ---
violin_box_plot(
    data=df[df['Architecture'] == 'Microfrontend'],
    metric='DOMContentLoaded',
    ylabel='DOMContentLoaded (ms)',
    title='Fase 1 — DOMContentLoaded por Stack de Microfrontend',
    filename='fig6_violin_dcl_phase1_mfe',
    implementations=['Angular Microfrontend',
                     'React Microfrontend',
                     'Vue Microfrontend'],
    cap_percentile=99,
    figsize=(8, 5),
)

# --- FIGURA 7: FASE 2 — DCL Vue MFE vs Vue Monolith ---
violin_box_plot(
    data=df[df['Stack'] == 'Vue'],
    metric='DOMContentLoaded',
    ylabel='DOMContentLoaded (ms)',
    title='Fase 2 — DOMContentLoaded: Vue Microfrontend vs Vue Monolith',
    filename='fig7_violin_dcl_phase2_vue',
    implementations=['Vue Microfrontend', 'Vue Monolith'],
    cap_percentile=99,
    figsize=(7, 5),
)

# --- FIGURA 8: FASE 2 — Load Complete Vue MFE vs Vue Monolith ---
violin_box_plot(
    data=df[df['Stack'] == 'Vue'],
    metric='LoadComplete',
    ylabel='Load Complete (ms)',
    title='Fase 2 — Load Complete: Vue Microfrontend vs Vue Monolith',
    filename='fig8_violin_loadcomplete_phase2_vue',
    implementations=['Vue Microfrontend', 'Vue Monolith'],
    cap_percentile=99,
    figsize=(7, 5),
)

# =========================================================================
# 4. RESUMO
# =========================================================================

print()
print("[3/3] Resumo dos arquivos gerados:")
generated = sorted(OUT_DIR.glob("*.pdf"))
for f in generated:
    size_kb = f.stat().st_size / 1024
    print(f"   {f.name:<45}  {size_kb:6.1f} KB")

print()
print(f"✅ {len(generated)} figuras salvas em:")
print(f"   {OUT_DIR}")
print()
print("Para incluir no LaTeX:")
print(r"   \includegraphics[width=\linewidth]{figures/fig1_violin_dcl_all}")
