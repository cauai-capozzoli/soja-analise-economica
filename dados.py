"""Leitura das Golds e preparação dos arquivos de distribuição."""
import io
import json
import zipfile
from pathlib import Path
from decimal import Decimal

import numpy as np
import pandas as pd
import xlsxwriter

ROOT = Path(__file__).resolve().parent
DATA = ROOT / 'data'
FILES = [DATA / (f'{s}_safra.parquet') for s in
         ('custos','precos','producao','rentabilidade')] + [DATA/'precos_mensais.parquet']
MAP = DATA / 'ufs.json'


def version():
    return tuple((p.stat().st_size, p.stat().st_mtime_ns) for p in FILES+[MAP])


def clean(df):
    """Adequação de Decimal, listas e datas para visualização e Excel."""
    for k in df.columns:
        s = df[k]
        if pd.api.types.is_datetime64_any_dtype(s):
            df[k] = s.astype('string')
        elif s.dtype == object:
            value = next(iter(s.dropna()), None)
            if isinstance(value, Decimal):
                df[k] = s.astype(float)
            elif isinstance(value, (list, np.ndarray)):
                df[k] = s.map(lambda a: ', '.join(map(str,a)) if isinstance(a,(list,np.ndarray)) else None)
            elif value is not None and not isinstance(value, (int, str, float, bool)):
                df[k] = s.astype('string')
    return df


def encode(df):
    packed = {}
    for name, s in df.items():
        if s.nunique() < len(s)*.45:
            codes, values = pd.factorize(s)
            packed[name] = (values.to_numpy().tolist(), codes.tolist())
        else:
            packed[name] = (None, s.astype(object).where(s.notna(),None).tolist())
    return packed


def series(d, cols):
    return d[cols.split()].astype(object).where(d[cols.split()].notna(),None).values.tolist()


def dashboard():
    tables = [clean(pd.read_parquet(f)) for f in FILES]
    c,p,y,r,m = tables
    keys = ['cultura code_muni safra plantio nome_aba','cultura uf ano_colheita',
            'cultura code_muni ano_colheita','cultura code_muni safra plantio nome_aba','uf periodo']
    for df, key, file in zip(tables,keys,FILES):
        if df.duplicated(key.split()).any() or df[key.split()].isna().any().any():
            raise ValueError('Chave ausente ou repetida em '+file.name)
    v = y.groupby(['ano_colheita','uf'],as_index=False)[['quantidade_t','area_plantada_ha','area_colhida_ha']].sum()
    r = r[r.flag_elegivel_analise].sort_values(['ano_colheita','municipio'])
    c = c[c.status_integridade=='APROVADO'].sort_values(['ano_colheita','municipio'])
    payload = dict(
        map=json.loads(MAP.read_text()),
        br=series(v,'ano_colheita uf quantidade_t area_plantada_ha area_colhida_ha'),
        r=series(r,'ano_colheita municipio uf custo_total_ha preco_medio_sc produtividade_plantada_sc_ha resultado_economico_ha margem_economica_pct preco_equilibrio_sc produtividade_equilibrio_sc_ha quantidade_t resultado_preco_minimo_ha resultado_preco_maximo_ha plantio resultado_economico_real_ha'),
        c=series(c,'ano_colheita municipio uf fertilizantes_ha sementes_ha quimicos_ha operacional_ha outros_ha custo_total_ha custo_total_real_ha plantio'),
        p=series(p,'ano_colheita uf preco_medio_sc preco_minimo_sc preco_maximo_sc preco_medio_real_sc qtd_meses_observados status_preco'),
        m=series(m,'uf periodo preco_saca_60kg'),
        tables=[encode(t) for t in tables])
    return json.dumps(payload,ensure_ascii=False,allow_nan=False,separators=(',',':'))


def export(idx, fmt):
    if fmt == 'zip':
        buf=io.BytesIO()
        with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as archive:
            for f in FILES+[MAP]:
                archive.write(f,f.name)
        return 'bases_soja.zip',buf.getvalue()
    if type(idx)!=int or not 0<=idx<len(FILES) or fmt not in ('parquet','xlsx','csv'):
        raise ValueError('Seleção inválida')
    path=FILES[idx]
    if fmt=='parquet':
        return path.name,path.read_bytes()
    df=clean(pd.read_parquet(path))
    if fmt=='csv':
        return path.stem+'.csv',df.to_csv(index=False,sep=';',decimal=',').encode('utf-8-sig')
    buf=io.BytesIO()
    with xlsxwriter.Workbook(buf,{'constant_memory':True,'strings_to_formulas':False,'strings_to_urls':False}) as book:
        sh=book.add_worksheet('Dados')
        head=book.add_format({'bold':True,'bg_color':'#123B77','font_color':'white'})
        sh.write_row(0,0,list(df.columns),head)
        sh.freeze_panes(1,1)
        sh.autofilter(0,0,len(df),len(df.columns)-1)
        for j,k in enumerate(df):
            sh.set_column(j,j,max(18,len(k)+4))
        df=df.astype(object).where(df.notna(),None)
        for i,values in enumerate(df.itertuples(index=False,name=None),1):
            sh.write_row(i,0,values)
    return path.stem+'.xlsx',buf.getvalue()
