# Custos, Preços e Rentabilidade da Soja Brasileira

Projeto de análise econômica da soja brasileira que conecta conhecimento agronômico, engenharia de dados e análise de negócios.

A proposta é explorar como custos de produção, preços recebidos e produtividade influenciam os resultados econômicos por referência regional e safra.

## Perguntas que orientam o projeto

- Como custos, preços e produtividade se relacionam em cada referência?
- Qual preço ou produtividade seria necessário para cobrir o custo?
- Como os componentes do custo variam entre referências e safras?
- Como mudanças nas premissas afetam o resultado econômico?

O resultado representa uma referência analítica, não o lucro efetivo de uma propriedade específica.

## Arquitetura dos dados

Avaliar a rentabilidade exige conectar informações produzidas com diferentes recortes. Os custos possuem referências municipais e tecnologias de produção; os preços são estaduais e mensais; a produção é municipal e anual.

Para relacionar essas bases, o projeto compatibiliza unidades, códigos geográficos e períodos, preservando as limitações de cada fonte.

O processamento foi estruturado em PostgreSQL local, no banco `dw_local`, com três camadas:

| Camada | Contribuição para o projeto |
|---|---|
| **Bronze — origem** | Preserva os dados recebidos e a identificação das cargas, permitindo conferir os resultados com as fontes |
| **Silver — integração** | Padroniza unidades, localização e períodos; identifica separadamente dados observados e estimados |
| **Gold — análise** | Relaciona custos, preços e produção para calcular indicadores, com critérios de qualidade e elegibilidade |

```mermaid
graph TD
    A["CONAB, IBGE e geobr"] --> B["Bronze: dados de origem"]
    B --> C["Silver: padronizacao e integracao"]
    C --> D["Gold: indicadores economicos"]
    D --> E["Exportacao: Parquet, CSV e Excel"]
    E --> F["Streamlit: dashboard e catalogo"]
```

As camadas Bronze, Silver e Gold são mantidas no PostgreSQL local. A aplicação publicada utiliza os arquivos exportados, sem acessar diretamente o banco.

O diagrama resume o fluxo principal. IPCA e malha territorial são referências utilizadas sem uma camada Silver própria.

### Por que essa arquitetura importa?

A organização em camadas permite investigar a origem de um resultado, atualizar as etapas afetadas por novas informações e reutilizar os dados tratados em outras análises.

As validações verificam chaves, unidades e integridade. Dados estimados permanecem identificados, enquanto os critérios de elegibilidade determinam quais referências podem compor as análises econômicas.

Essa estrutura melhora a consistência e a manutenção do projeto, mas não elimina as limitações das fontes. O preço estadual, por exemplo, continua sendo uma aproximação para a referência municipal.

### Processamento local e aplicação publicada

Os notebooks realizam a ingestão, transformação e construção dos indicadores no ambiente local.

A aplicação publicada utiliza arquivos exportados e não se conecta ao PostgreSQL do computador. Assim, o dashboard pode ser consultado independentemente da disponibilidade do ambiente de processamento.

Este repositório reúne a aplicação e seus arquivos de consumo. A arquitetura descrita também contempla etapas anteriores à publicação; os notebooks de processamento e a infraestrutura local não estão necessariamente incluídos aqui.

## Tecnologias utilizadas

| Tecnologia | Papel no projeto |
|---|---|
| **Python e Jupyter** | Ingestão, transformação, validação e exportação |
| **PostgreSQL e SQL** | Armazenamento em camadas e modelagem dos indicadores |
| **Docker e pgAdmin Web** | Ambiente e administração do banco local |
| **SQLAlchemy e psycopg** | Comunicação entre Python e PostgreSQL |
| **pandas e PyArrow** | Manipulação dos dados e leitura e gravação de Parquet |
| **XlsxWriter** | Geração de planilhas e dicionários de dados |
| **Streamlit** | Execução da aplicação interativa |
| **HTML, CSS e JavaScript** | Interface, visualizações e simulações |
| **GitHub** | Versionamento e distribuição da aplicação |
| **GitHub Pages** | Apresentação do projeto no portfólio |

## Fontes e integração

| Fonte | Informação utilizada |
|---|---|
| **CONAB** | Custos de produção e preços recebidos pelo produtor |
| **IBGE — PAM** | Produção e áreas agrícolas municipais |
| **IBGE — LSPA** | Estimativas estaduais da safra |
| **IBGE — IPCA** | Correção monetária para comparação entre períodos |
| **geobr / IBGE** | Referências e malhas territoriais |

A integração considera códigos geográficos, safra, ano da colheita e unidades padronizadas. Os preços utilizados na análise são expressos por saca de 60 kg.

## Indicadores econômicos

A relação central é:

**Resultado econômico por hectare = produtividade × preço − custo total**

| Indicador | Interpretação |
|---|---|
| **Receita bruta por hectare** | Valor estimado da produção ao preço de referência |
| **Resultado econômico por hectare** | Diferença entre receita estimada e custo total |
| **Margem econômica** | Participação do resultado na receita |
| **Retorno sobre o custo** | Resultado em relação ao custo |
| **Preço de equilíbrio** | Preço necessário para cobrir o custo |
| **Produtividade de equilíbrio** | Produção necessária para cobrir o custo ao preço considerado |

A produtividade empregada na rentabilidade utiliza a área plantada, considerando que o custo também incide sobre áreas que não chegam a ser colhidas.

## Aplicação

A interface está disponível em português e inglês.

- **Brasil:** panorama de produção, área e rendimento por UF.
- **Custos:** composição dos custos e comparação entre referências.
- **Preços:** histórico mensal e referências anuais por UF.
- **Rentabilidade:** resultados e pontos de equilíbrio das referências elegíveis.
- **Simulador:** exploração de cenários de preço, produtividade e custo.
- **Consultar:** consulta dos registros e exportação do filtro.
- **Downloads:** arquivos disponíveis e respectivos dicionários.
- **Guia da soja:** contexto da cultura, fórmulas, metodologia e fontes.

As simulações utilizam 10 mil cenários com variações triangulares independentes e ilustrativas. Não representam uma previsão probabilística validada para uma propriedade.

## Catálogo e disponibilidade dos dados

O catálogo apresenta 16 entradas distribuídas entre bronze, silver e gold.

A edição preparada para publicação contém:

- **4 tabelas disponíveis;**
- **5 amostras;**
- **7 entradas pendentes.**

A existência de uma entrada no catálogo não significa que a base completa esteja disponível para download. Consulte a situação indicada em cada tabela.

Os formatos disponíveis variam por entrada e podem incluir Parquet, CSV, Excel e dicionários de dados.

## Estrutura da aplicação

| Arquivo ou pasta | Responsabilidade |
|---|---|
| `app.py` | Inicialização da aplicação, cache e comunicação com o componente visual |
| `dados.py` | Leitura dos dados, validação das chaves e preparação do painel |
| `catalog.py` | Leitura do catálogo e atendimento aos downloads |
| `data/` | Arquivos utilizados pelas análises |
| `catalogo/` | Catálogo, bases distribuídas e dicionários |
| `frontend/` | Interface, estilos, scripts e fontes |
| `.streamlit/` | Configuração visual e de execução |
| `requirements.txt` | Dependências Python |

## Execução local

Na pasta que contém `app.py`, crie o ambiente virtual e instale as dependências.

### Windows — PowerShell

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run app.py
```

### Linux ou macOS

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m streamlit run app.py
```

Acesse `http://localhost:8501`.

As pastas `data`, `catalogo`, `frontend` e `.streamlit` devem permanecer junto de `app.py`.

## Atualização

Para corrigir dados do mesmo período, substitua os arquivos mantendo nomes e esquemas compatíveis, reinicie a aplicação e confira os resultados.

Para incluir uma nova safra, revise também os períodos, referências, estimativas e notas metodológicas da interface.

A publicação utiliza um recorte exportado dos dados. Ela não consulta automaticamente as fontes nem o banco local.

## Limitações e cuidados de interpretação

- Os resultados econômicos se referem às referências disponíveis e não representam todos os produtores de uma região.
- O preço é estadual, enquanto custos e produtividade possuem referência municipal.
- Dados observados, estimados e provisórios devem ser interpretados conforme sua identificação.
- Não se deve somar produção ou área na tabela de rentabilidade quando esses valores se repetem entre tecnologias.
- As médias das referências de custo não representam automaticamente o custo médio do Brasil ou de uma UF.
- A produção municipal de 2026 é estimada com base no LSPA de novembro e em informações históricas da PAM.
- A reconciliação estadual dessa estimativa permanece pendente; ES e RN não figuram nessa safra.
- Os dois registros pendentes com produção zero entram no total territorial.
- As referências econômicas disponíveis cobrem municípios com cerca de 8,52% da produção da base em 2025/26.
- A safra 2026/27 dispõe somente de referências de custo.
- A cobertura da correção monetária e o caráter provisório dos valores devem ser conferidos na metodologia.
- Os downloads podem incluir campos técnicos e registros que não são elegíveis para a análise econômica.

## Autor

**Cauai Capozzoli**

Engenheiro agrônomo com atuação em engenharia de dados e analítica de negócios.

Construção de sistemas decisórios para o agronegócio, conectando dados, contexto econômico e interpretação.

[GitHub](https://github.com/cauai-capozzoli)
