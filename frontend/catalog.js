let layerFilter=-1
function catalogue(en){
 const L=(pt,eng)=>en?eng:pt, esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const list=window.payload.catalog, names=['Bronze','Silver','Gold'],ready=list.filter(t=>t.n!=null).length
 const btn=(i,fmt,label)=>'<button class="mini" onclick="requestFile('+i+',\''+fmt+'\')">'+label+'</button>'
 let h='<article class="downloadhero"><h2>'+L('Catálogo de dados','Data catalogue')+'</h2><p>'+ready+' / 16 '+L('tabelas com arquivo disponível, incluindo amostras. Os pacotes por camada contêm Parquet e dicionários.','tables with files, including samples. Layer archives contain Parquet files and dictionaries.')+'</p><br>'+btn(0,'all',L('Baixar dicionário geral · Excel','Download full dictionary · Excel'))+'</article><div id="receipt" class="note" aria-live="polite"></div><div class="filters">'+[L('Todas','All'),...names].map((k,i)=>'<button class="'+(layerFilter==i-1?'chosen':'')+'" onclick="layerFilter='+(i-1)+';jump(7)">'+k+'</button>').join(' ')+'</div>'
 const status={'Disponível':L('Disponível','Available'),'Amostra':L('Amostra','Sample'),'Pendente':L('Aguardando exportação','Awaiting export')}
 names.forEach((nm,j)=>{
 if(layerFilter!=-1&&j!=layerFilter)return
 let a=list.filter(t=>t.layer.startsWith('0'+j)),start=[0,6,12][j]
 h+='<article><div class=row><h2>'+nm+' · '+[L('Origem','Sources'),L('Dados tratados','Processed data'),L('Indicadores','Analytics')][j]+'</h2>'+(a.some(t=>t.n!=null)?btn(start,'layer','ZIP · '+nm):'')+'</div>'
 a.forEach((t,x)=>{
 let i=start+x
 h+='<div class="catitem"><div class=row><b>'+esc(t.name)+'</b><small>'+status[t.status]+'</small></div><p>'+esc(en?t.en:t.pt)+'</p><small>'+esc(t.source)
 if(t.n===null){h+=' · '+L('O dicionário será gerado ao receber o arquivo.','The dictionary will be generated upon export.')+'</small></div>';return}
 h+=' · '+t.n.toLocaleString(en?'en-US':'pt-BR')+L(' linhas · ',' rows · ')+t.cols.length+L(' colunas',' fields')+' · '+esc(t.origin)+'</small><div class=catbuttons>'+['parquet','xlsx','csv','dict'].map((k,n)=>t.formats[k]?btn(i,k,['Parquet','Excel','CSV',L('Dicionário XLSX','Dictionary XLSX')][n]):'').join(' ')+'</div>'
 if(!t.formats.xlsx)h+='<small>'+L('Excede os limites do Excel. Use Parquet para preservar o conteúdo.','Exceeds Excel limits. Use Parquet to preserve the contents.')+'</small>'
 h+='<details><summary>'+L('Ver dicionário de dados','View data dictionary')+'</summary><div class=scroll><table><tr>'+[L('Campo','Field'),L('Descrição','Definition'),L('Unidade','Unit'),L('Regra','Rule'),L('Tipo','Type'),L('Nulos','Nulls')].map(v=>'<th>'+v+'</th>').join('')+'</tr>'+t.cols.map(c=>'<tr>'+[c[0],c[en?4:3],c[2],c[5],c[1],c[6]].map(v=>'<td>'+esc(v===''?'—':v)+'</td>').join('')+'</tr>').join('')+'</table></div></details></div>'
 })
 h+='</article>'})
 return h+'<p>'+L('sc = saca de 60 kg. Ap e Ac são áreas plantada e colhida. P é preço, Y é produtividade plantada, C é custo, R é receita e M é saldo por hectare.','sc = 60 kg bag. Ap and Ac are planted and harvested areas. P is price, Y is yield per planted hectare, C is cost, R is revenue and M is balance per hectare.')+'</p><button onclick="drill(2)">'+L('Exportar seleção em CSV','Export filtered CSV')+'</button>'
}
