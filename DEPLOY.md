# Publicação no Streamlit Community Cloud

Esta pasta é uma cópia preparada para publicação. O repositório original não foi alterado.

1. Crie no GitHub um repositório público chamado `soja-analise-economica`, sem inicializar README, licença ou gitignore.
2. Abra esta pasta no VS Code e execute os comandos abaixo. Substitua SEU_USUARIO pelo usuário correto.

```powershell
git init -b main
git add .
git status
git commit -m "Publica primeira versao do dashboard de soja"
git remote add origin https://github.com/SEU_USUARIO/soja-analise-economica.git
git push -u origin main
```

3. Acesse https://share.streamlit.io/, conecte sua conta GitHub e crie uma aplicação.
4. Selecione o repositório, a branch `main` e o arquivo `app.py`. Nas opções avançadas, use Python 3.12, conforme o ambiente indicado no README original.
5. Escolha um subdomínio disponível e publique.
6. Verifique a abertura, filtros, PT/EN, simulador, guia e downloads (CSV, Excel, Parquet, dicionários e ZIPs por camada).
7. Copie a URL aprovada para o card do projeto no portfólio.

## Conteúdo publicado

O catálogo tem 16 entradas: quatro disponíveis, cinco amostras e sete pendentes. Entradas pendentes não oferecem dados completos. Os arquivos presentes são públicos para quem acessar a aplicação. Esta edição preserva as limitações metodológicas do README.

## Atualizações

Edite a cópia de publicação com os dados ou códigos revisados, teste e envie um novo commit. O Streamlit acompanha o repositório conectado. Não inclua `.venv`, credenciais ou arquivos privados.

Não substitua o repositório do portfólio por esta pasta: o dashboard é uma aplicação independente.
