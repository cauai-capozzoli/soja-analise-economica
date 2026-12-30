# Custos, Preços e Rentabilidade da Soja Brasileira
 
Use o seletor no cabeçalho para alternar entre Português e English. O guia acompanha a seleção. As exportações de dados mantêm os campos originais.

Choose English in the header for the English interface and guide. Extract the full ZIP and open iniciar.bat on Windows with Python installed. Data exports keep the original field names.

Aplicação Streamlit para o retrato dos dados de dezembro de 2026. O servidor Python lê arquivos Parquet locais e prepara os downloads. O componente visual usa HTML, CSS e JavaScript locais e mantém o simulador no navegador. Sem banco, DuckDB, CDN, token ou compilação de frontend.

## Início rápido no Windows

Extraia o ZIP por inteiro. Abra iniciar.bat. O script procura Python 3.11 a 3.14 no ambiente local, no launcher e no PATH. Para indicar um executável, use no PowerShell .\iniciar.bat "C:\caminho\python.exe". Os exemplos manuais usam 3.12. Na primeira abertura, o script cria o ambiente .venv e baixa as bibliotecas do requirements.txt. Para encerrar, pressione Ctrl+C na janela do servidor.

## Início pelo terminal do VS Code

Na pasta que contém app.py execute

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run app.py --server.headless=false
```

No macOS ou Linux

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m streamlit run app.py
```

Acesse http://localhost:8501 se o navegador não abrir. A primeira carga pode levar alguns segundos. A aplicação foi testada em Python 3.12. Mantenha a pasta .streamlit na raiz do projeto.

## Como usar
 
A aba Guia da soja apresenta a cultura e a cadeia da soja, fórmulas, exemplo e fontes. O botão de download gera um HTML autônomo. A série inclui 2025/26 com os dados disponíveis. A metodologia detalha as estimativas. As classificações técnicas dos arquivos originais permanecem intactas.

A abertura compara os mesmos 15 municípios por tecnologia e safra. Siga pelos botões ao fim das páginas ou escolha uma seção no menu. A tipografia prioriza Segoe UI no Windows.

- Brasil apresenta produção, área e rendimento por UF. Clique no mapa ou use a lista de UFs. Ao consultar municípios, a aba Consultar abre com a safra e a UF escolhidas.
- Custos apresenta os componentes e os totais nominais ou corrigidos para 2025. A cor representa a média simples das referências aprovadas na UF. Escolha uma tecnologia e um município para ver o valor individual. A transferência para o simulador usa o custo selecionado e mantém preço e produtividade de 2025/26. Confira a base monetária antes de comparar.
- Preços mostra o histórico mensal observado e a referência anual da UF. Dezembro de 2026, quando estimado pelo M02, aparece somente como estimativa e não integra os extremos observados.
- Rentabilidade compara as referências elegíveis. O conjunto fixo reúne 15 municípios com mesma tecnologia nas sete safras. Os resultados regionais não representam todos os produtores. A classificação do teste de preço usa o sinal estrito, inclusive para Primavera do Leste em 2023/24, com saldo máximo de −R$ 0,80/ha.
- Simulador usa 17 referências de 2025/26. A data altera o calendário e a sugestão opcional de preço mensal. Não prevê produtividade por época. Os 10 mil cenários usam variações triangulares independentes e ilustrativas. O cenário guardado dura até fechar ou recarregar a página.
- Consultar permite baixar todas as linhas do filtro em CSV, inclusive as que estão fora da página exibida.
- Downloads entrega Excel, Parquet e CSV completos por base, e um ZIP com os Parquets e o mapa. Os arquivos completos incluem pendências e campos técnicos. O Parquet preserva os tipos originais. Verifique as condições de redistribuição antes de publicar dados para terceiros.

## Arquivos e atualização

- app.py registra o componente do Streamlit, controla o cache e responde aos pedidos de download.
- dados.py lê e confere as chaves dos cinco arquivos, agrega o panorama estadual e gera os arquivos para download.
- data contém as quatro Golds originais fornecidas, precos_mensais.parquet convertido da amostra de 1.287 preços e ufs.json com contornos SVG simplificados da malha geobr fornecida.
- frontend contém o componente, os estilos, a comunicação com Streamlit e IBM Plex Sans com licença OFL.

Para corrigir dados do mesmo período, substitua os Parquets mantendo nomes e esquemas, reinicie o servidor e recarregue a página. Para uma safra nova, revise também os anos, o M02, as quantidades de referência e as notas do recorte em frontend/painel.js e index.html. As tabelas completas seguem para o navegador. Use apenas dados que possam ser compartilhados com quem acessar a aplicação.

## Limites da edição

Em 2026 a produção municipal é estimada a partir do LSPA de novembro. A reconciliação estadual está pendente. ES e RN não figuram nessa safra. Os dois registros pendentes com produção zero entram no total territorial. As referências econômicas disponíveis cobrem municípios com cerca de 8,52% da produção da base em 2025/26. O IPCA de 2026 é provisório. A safra 2026/27 dispõe somente de referências de custo.
