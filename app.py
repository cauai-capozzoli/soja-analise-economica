"""Painel Streamlit de soja. Execute com streamlit run app.py."""
import base64, json
import catalog
import streamlit as st
import streamlit.components.v1 as components
from dados import ROOT, dashboard, export, version

st.set_page_config(page_title='Custos, Preços e Rentabilidade da Soja Brasileira',layout='wide',initial_sidebar_state='collapsed')
st.markdown("""<style>
header[data-testid="stHeader"], [data-testid="stToolbar"], #MainMenu, footer {display:none}
[data-testid="stMainBlockContainer"],.block-container {max-width:none!important;padding:0!important}
[data-testid="stElementContainer"]:has(.stMarkdown) {display:none}
[data-testid="stVerticalBlock"]{gap:0}
iframe {border:none;display:block}
</style>""",unsafe_allow_html=True)
painel=components.declare_component('margem_soja',path=str(ROOT/'frontend'))


@st.cache_data(show_spinner=False,max_entries=2)
def snapshot(stamp):
    return json.dumps(dict(json.loads(dashboard()),catalog=catalog.load()),ensure_ascii=False)


@st.cache_data(show_spinner=False,max_entries=8)
def download(stamp,i,fmt):
    name,content=catalog.artifact(i,fmt)
    return dict(name=name,body=base64.b64encode(content).decode())


stamp=version()+(str(catalog.current()),(catalog.current()/'catalogo.json').stat().st_mtime_ns,)
response=st.session_state.get('response')
request=painel(base=snapshot(stamp),reply=response,key='soja',default=None)
if request and request.get('token')!=st.session_state.get('last'):
    st.session_state.last=request['token']
    try:
        reply=download(stamp,request['idx'],request['fmt'])
    except Exception as err:
        reply={'error':str(err)}
    st.session_state.response=dict(reply,token=request['token'])
    st.rerun()
