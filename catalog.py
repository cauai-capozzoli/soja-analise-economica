from pathlib import Path
import json,io,zipfile,re,shutil
import pandas as pd
import pyarrow.parquet as pq
import xlsxwriter
from dados import ROOT, FILES, clean
spec="""conab_custos_producao|CONAB|Despesa na planilha de origem. Permite conferir o custo de cada operação e os totais de controle.|Source expense lines for checking operation costs and totals.
conab_precos_produtor|CONAB|Cotação do produtor na unidade comercial original. Confira a unidade antes de comparar mercados.|Producer quotes in original units. Check units before comparing markets.
geobr_malha_territorial|geobr|Feição territorial por nível geográfico. Conecte os indicadores por código IBGE. Para geometrias use Parquet.|Geographic features by level. Join by IBGE code. Use Parquet for geometry.
ibge_ipca_anual|IBGE|Índice médio por ano e fator usado para comparar valores em reais do mesmo ano-base.|Annual average index and deflator for constant-price comparisons.
ibge_lspa_soja|IBGE · LSPA|Estimativa estadual por período de levantamento. Use a mesma edição para conferir os totais municipais.|State estimates by survey period. Match vintages when checking local totals.
ibge_pam_soja|IBGE · PAM|Produção agrícola municipal por ano. O valor da produção informado pela PAM não entra nas receitas do painel.|Annual municipal output. PAM production value is excluded from dashboard revenue.
custos_producao|CONAB|Uma despesa por linha e referência. Os cinco grupos preservam a classificação de Outros.|Expense lines by cost reference. The Other category is retained.
estimativas_safras_uf|IBGE · LSPA|Estimativas de área, produção e rendimento por UF e safra para validar a distribuição municipal.|State crop estimates for validating municipal allocation.
precos_agricolas|CONAB|Preços ao produtor padronizados em sacas de 60 kg. Verifique o período e a UF.|Producer prices standardized to 60 kg bags by period and state.
precos_mensais_consolidados|CONAB · M02|Uma referência mensal por UF. M02 estima dezembro de 2026 pela média observada de setembro a novembro na mesma UF.|Monthly state prices. M02 uses September–November observations for December 2026.
producao_municipal_consolidado|PAM + LSPA|Produção municipal por safra com dados da PAM e estimativas desagregadas do LSPA. Diferencie a origem ao agregar.|Municipal crop data combining PAM and allocated LSPA estimates. Check origin before aggregation.
produtividade_agricola|IBGE · PAM|Produção por município e ano. Permite conferir o rendimento oficial e o calculado pela área colhida.|Municipal annual production for comparing reported and calculated yields.
p01_custos_safra|CONAB + IPCA|Custo por município, safra, tecnologia e aba. Filtre APROVADO e confira a base monetária.|Cost by municipality, crop year, technology and source sheet. Filter APROVADO and check the price base.
p01_precos_safra|CONAB + IPCA|Preço estadual no ano final da safra. Os extremos consideram apenas meses observados.|State prices over the harvest calendar year. Extremes exclude estimates.
p01_producao_safra|PAM + LSPA|Produção por município e safra. Para obter o rendimento nacional, divida a produção somada pela área correspondente somada.|Municipality and crop year. Divide total output by total corresponding area for national yield.
p01_rentabilidade_safra|G01 + G02 + G03|Uma linha por referência de custo. Filtre flag_elegivel_analise. Evite somar área ou produção repetida entre tecnologias.|One row per cost reference. Filter flag_elegivel_analise. Avoid counting repeated areas and output across technologies."""
SPECS=[s.split('|') for s in spec.splitlines()]
LAYERS=['00_bronze']*6+['01_silver']*6+['02_gold']*4
SAMPLES={2:'geobr_malha_territorial.xlsx',3:'ipca_anual.xlsx',6:'custos_producao_silver.xlsx',8:'precos_mensais.xlsx',11:'producao_ibge.xlsx'}
def initial(i):
    if i>=12:return FILES[i-12]
    if i==8:return FILES[4]
    return ROOT/'amostras'/f'{i}.parquet'
def current():
    tag=ROOT/'versao.txt'
    return ROOT/'edicoes'/tag.read_text().strip() if tag.exists() else ROOT/'catalogo'
def load():
    return json.loads((current()/'catalogo.json').read_text('utf8'))
def artifact(i,fmt):
    if type(i)!=int or not 0<=i<16 or fmt not in ['xlsx','parquet','csv','dict','all','layer']:raise ValueError('Formato inválido')
    c=load()
    if fmt=='all':p=current()/'Dicionarios.xlsx'
    elif fmt=='layer':p=current()/(LAYERS[i]+'.zip')
    else:
        entry=c[i]
        if fmt not in entry['formats']:raise ValueError('Indisponível')
        p=current()/entry['formats'][fmt]
    return p.name,p.read_bytes()

def dictionary(i,path,comments):
    rows=[]
    desc=json.loads((ROOT/'termos.json').read_text('utf8'))
    meta=pq.read_schema(path)
    nulls=pq.read_table(path)
    for col in meta:
        k=col.name
        pt,en,unit,formula=desc.get(k,[comments.get(k) or 'Campo da origem sem definição documentada.','Source field. See original database comment, if available.','',''])
        rows.append([k,str(col.type),unit,pt,en,formula,nulls[k].null_count,comments.get(k,'')])
    return rows

def guide(book,entries):
    head=book.add_format({'bold':True,'bg_color':'#123B77','font_color':'white'})
    txt=book.add_format({'text_wrap':True,'valign':'vcenter'})
    for j,(title,headers,sizes) in enumerate([('Tabelas',['Camada','Tabela','Fonte','Situação','Linhas','Descrição','Description','Arquivo'],[16,37,25,21,12,60,60,46]),('Campos',['Tabela','Coluna','Tipo Parquet','Unidade','Definição','Definition','Cálculo / regra','Nulos','Comentário DW'],[36,38,28,18,48,48,46,12,40])]):
        s=book.add_worksheet(title);s.freeze_panes(1,2);s.write_row(0,0,headers,head)
        for a,width in enumerate(sizes):s.set_column(a,a,width)
        ix=1
        for e in entries:
            data=[[e['layer'],e['name'],e['source'],e['status'],e['n'],e['pt'],e['en'],e['origin']]] if j==0 else [[e['name']]+v for v in e['cols']]
            for row in data:
                s.write_row(ix,0,row,txt);s.set_row(ix,82);ix+=1
        s.autofilter(0,0,ix-1,len(headers)-1)

def build(folder,paths,comments=None,fromdw=False):
    folder.mkdir(exist_ok=True,parents=True)
    out=[]
    for i,(name,source,pt,en) in enumerate(SPECS):
        path=paths[i]
        ok=path.is_file()
        sample=i in SAMPLES and not fromdw
        tag=name+('_amostra' if sample else '')
        e=dict(name=name,layer=LAYERS[i],source=source,pt=pt,en=en,status=('Amostra' if sample else 'Disponível') if ok else 'Pendente',origin=(SAMPLES[i] if sample else path.name) if ok else '',formats={},cols=[],n=None)
        out.append(e)
        if not ok:continue
        e['cols']=dictionary(i,path,(comments or {}).get(i,{}))
        e['n']=pq.ParquetFile(path).metadata.num_rows
        df=clean(pd.read_parquet(path))
        fm=e['formats']
        fm.update(parquet=tag+'.parquet',csv=tag+'.csv',dict=tag+'_dicionario.xlsx')
        shutil.copyfile(path,folder/fm['parquet'])
        df.to_csv(folder/fm['csv'],index=False,sep=';',decimal=',',encoding='utf-8-sig')
        opts={'constant_memory':True,'strings_to_formulas':False,'strings_to_urls':False}
        with xlsxwriter.Workbook(folder/fm['dict'],opts) as book:guide(book,[e])
        if e['n']<=1048575 and not any(s.dropna().astype(str).str.len().max()>32767 for _,s in df.items() if pd.api.types.is_string_dtype(s.dtype) or s.dtype==object):
            fm['xlsx']=tag+'.xlsx'
            with xlsxwriter.Workbook(folder/fm['xlsx'],opts) as book:
                sh=book.add_worksheet('Dados');sh.freeze_panes(1,1);sh.autofilter(0,0,len(df),len(df.columns)-1)
                sh.write_row(0,0,list(df.columns),book.add_format({'bold':True,'bg_color':'#123B77','font_color':'white'}))
                sh.set_column(0,len(df.columns)-1,24)
                for ix,row in enumerate(df.astype(object).where(df.notna(),None).itertuples(index=False,name=None),1):sh.write_row(ix,0,row)
                guide(book,[e])
    with xlsxwriter.Workbook(folder/'Dicionarios.xlsx',opts) as book:guide(book,out)
    for layer in set(LAYERS):
        with zipfile.ZipFile(folder/(layer+'.zip'),'w',zipfile.ZIP_DEFLATED) as z:
            for e in out:
                if e['layer']==layer and e['formats']:
                    for ext in ('parquet','dict'):
                        f=e['formats'][ext];z.write(folder/f,f)
    (folder/'catalogo.json').write_text(json.dumps(out,ensure_ascii=False),'utf8')
    return out
if __name__=='__main__':build(ROOT/'catalogo',[initial(i) for i in range(16)])
