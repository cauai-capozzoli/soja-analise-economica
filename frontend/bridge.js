const shell=document.getElementById("shell"),ptShell=shell.innerHTML,enShell="<header><nav><b>Brazilian Soybean Costs, Prices and Profitability</b><div id=\"tabs\"></div><select id=\"lang\" aria-label=\"Idioma / Language\" onchange=\"setLanguage(this.value)\"><option value=\"pt\">Português</option><option value=\"en\">English</option></select></nav></header>\n<main><div class=\"intro row\"><div><div id=\"tag\" class=\"over\"></div><h1 id=\"headline\"></h1></div><div id=\"controls\"></div></div>\n<div id=\"sim\" class=\"layout\"><aside>\n<div class=row><h3>My farm</h3><button class=mini onclick=\"resetSim()\">Reset</button></div>\n<label>Reference municipality<select id=\"loc\"></select></label>\n<label class=half>Area (ha)<input type=number id=\"area\" value=100 min=.01 max=10000000 step=any required></label>\n<label class=half>Yield (bags/ha)<input id=\"yield\" type=number min=0 max=1000 step=any required></label>\n<label class=half>Sale price (R$/bag)<input id=\"price\" type=number min=0 max=100000 step=any required></label>\n<label class=half>Cost (R$/ha)<input id=\"cost\" type=number min=.01 max=10000000 step=any required></label>\n<div id=\"quick\" class=\"note\"></div><small id=\"ref\"></small><div id=\"costbtn\"></div>\n<hr><h3>When will I sell?</h3>\n<label>Planting date<input type=date id=\"start\" min=\"2025-01-01\" max=\"2030-12-31\" value=\"2026-10-15\" required></label>\n<div class=two><label>Cycle length in days<input id=\"days\" value=120 type=number min=60 max=240 required></label><label>Months to wait<input id=\"wait\" value=0 type=number min=0 max=24 required></label></div>\n<small id=\"timing\"></small><div id=\"monthbtn\"></div>\n<p>Dates help plan sales. Yield is not adjusted for weather or planting windows.</p>\n<button onclick=\"refill()\" class=wide>Restore 2025/26 values</button></aside><div id=\"result\"></div></div>\n<section id=\"other\"></section><div id=\"next\"></div></main>\n<footer><h2>Brazilian Soybean Costs, Prices and Profitability</h2>Soybeans · 60 kg bag &nbsp; | &nbsp; CONAB · IBGE PAM and LSPA · IPCA · geobr &nbsp; | &nbsp; December 2026 snapshot. Updated by file.</footer>\n";
let english=false;
function setLanguage(lang){
 window.sojaState=window.captureSoja?.();
 english=lang==="en";
 document.documentElement.lang=english?"en":"pt-BR";
 shell.innerHTML=english?enShell:ptShell;
 document.title=shell.querySelector("nav b").textContent;
 document.getElementById("lang").value=lang;
 try{localStorage.sojaLang=lang}catch{}
 (english?mountEN:mount)(window.payload);
}
let initialized = false,
  pending = null,
  prevURL = null;
function send(type, payload = {}) {
  parent.postMessage(
    { isStreamlitMessage: true, type: "streamlit:" + type, ...payload },
    "*",
  );
}
function requestFile(idx, fmt) {
  if (pending) return;
  pending = String(Date.now());
  document.getElementById("receipt").textContent = (english?"Preparing file…":"Preparando arquivo…");
  send("setComponentValue", {
    value: { idx, fmt, token: pending },
    dataType: "json",
  });
}
function showReply(reply) {
  if (!reply || reply.token !== pending) return;
  pending = null;
  const el = document.getElementById("receipt");
  if (!el) return;
  if (reply.error) {
    el.textContent = reply.error;
    return;
  }
  if (prevURL) URL.revokeObjectURL(prevURL);
  const raw = atob(reply.body),
    bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  prevURL = URL.createObjectURL(
    new Blob([bytes], { type: "application/octet-stream" }),
  );
  let a = document.createElement("a");
  a.href = prevURL;
  a.download = reply.name;
  a.textContent = reply.name;
  el.textContent = (english?"File ready. Download again at ":"Arquivo pronto. Para baixar novamente, clique em ");
  el.append(a);
  a.click();
}
window.addEventListener("message", (e) => {
  if (e.source !== parent || e.data.type !== "streamlit:render") return;
  if (!initialized) {
    initialized = true;
    window.payload=JSON.parse(e.data.args.base);let pref="pt";try{pref=localStorage.sojaLang||pref}catch{}setLanguage(pref);
    new ResizeObserver(() =>
      send("setFrameHeight", {
        height: Math.ceil(document.body.getBoundingClientRect().height) + 8,
      }),
    ).observe(document.body);
  }
  showReply(e.data.args.reply);
});
send("componentReady", { apiVersion: 1 });
