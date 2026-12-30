function mount(D) {
  const $ = (id) => document.getElementById(id),
    v = (id) => +$(id).value,
    n = (x, d = 2) =>
      Number.isFinite(x)
        ? x.toLocaleString("pt-BR", {
            minimumFractionDigits: d,
            maximumFractionDigits: d,
          })
        : "—",
    money = (x) => (Number.isFinite(x) ? "R$ " + n(x) : "—"),
    pct = (x) => (Number.isFinite(x) ? n(x, 1) + "%" : "—"),
    sum = (a, j) => a.reduce((s, t) => s + t[j], 0),
    avg = (a) => a.reduce((s, x) => s + x, 0) / a.length,
    sf = (y) => y - 1 + "/" + String(y).slice(-2),
    color = (x) => (x < 0 ? "negative" : "positive"),
    signed = (x) => '<b class="' + color(x) + '">' + money(x) + "</b>",
    row = (a, b) =>
      "<div class=row><span>" + a + "</span><b>" + b + "</b></div>",
    box = (t, x, s = "") =>
      "<div><small>" +
      t +
      "</small><strong>" +
      x +
      "</strong><small>" +
      s +
      "</small></div>",
    stats = (...a) => "<div class=stats>" + a.join("") + "</div>",
    rail = (w, cl = "") =>
      '<div class=rail><i class="' +
      cl +
      '" style="width:' +
      Math.min(100, Math.max(0, w)) +
      '%"></i></div>',
    card = (h, x) => "<article><h2>" + h + "</h2>" + x + "</article>",
    note = (x) => "<div class=note>" + x + "</div>",
    button = (x, code, cl = "") =>
      '<button class="' + cl + '" onclick="' + code + '">' + x + "</button>",
    table = (h, a) =>
      "<div class=scroll><table><tr>" +
      h.map((x) => "<th>" + x + "</th>").join("") +
      "</tr>" +
      a
        .map(
          (r) => "<tr>" + r.map((x) => "<td>" + x + "</td>").join("") + "</tr>",
        )
        .join("") +
      "</table></div>",
    seq = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i),
    opt = (a, x, fn = (t) => t) =>
      a
        .map(
          (t) =>
            '<option value="' +
            t +
            '" ' +
            (t == x ? "selected" : "") +
            ">" +
            fn(t) +
            "</option>",
        )
        .join(""),
    refs = D.r
      .filter((a) => a[0] == 2026)
      .sort((a, b) => a[1].localeCompare(b[1], "pt-BR")),
    names = refs.map((t) => t[1]),
    years = seq(2020, 2026),
    months = [
      "jan",
      "fev",
      "mar",
      "abr",
      "mai",
      "jun",
      "jul",
      "ago",
      "set",
      "out",
      "nov",
      "dez",
    ],
    labels = [
      "Simulador",
      "Brasil",
      "Rentabilidade",
      "Custos",
      "Guia da soja",
      "Preços",
      "Consultar",
      "Downloads",
      "Início",
    ];
  let tab = 0,
    year = 2026,
    city = "Sorriso",
    shock = 10,
    previous = null,
    priceHint = 0,
    metric = 2,
    openRisk = false;
  $("loc").innerHTML = opt(
    names,
    city,
    (x) => x + " · " + refs.find((a) => a[1] == x)[2],
  );
  function opening(){
    const fixedRows=D.r.filter(t=>D.r.filter(q=>q[1]===t[1] && q[13]===t[13]).length===7);
    const counts=years.map(y=>fixedRows.filter(t=>t[0]===y && t[6]>0).length);
    return `<div class="cover">
      <div><div class="eyebrow">ECONOMIA AGRÍCOLA</div>
      <h1>Em quais safras a soja pagou os custos?</h1>
      <p>Acompanhe como o preço da saca e a produtividade mudaram o resultado por hectare entre 2019/20 e 2025/26.</p>
      <button class="forward" onclick="jump(1)">Explorar a produção &nbsp; →</button></div>
      <div class="figure"><h2>Quantos municípios tiveram saldo positivo?</h2>
      <div>Mesmos 15 municípios em todas as safras</div>
      <div class="bars">${years.map((y,i)=>`<div><b>${counts[i]}</b><i style="height:${counts[i]*9}px"></i><span>${sf(y).slice(2)}</span></div>`).join("")}</div>

      <p>De 2023/24 para 2024/25, o número de municípios com saldo positivo passou de <b>${counts[4]} para ${counts[5]}</b>. A amostra mantém a mesma tecnologia em cada município e não representa a média nacional.</p></div></div>
      <div class="reading"><div><h2>Como calculamos o saldo</h2>
      <p>Multiplicamos a produção por hectare plantado, em sacas de 60 kg, pelo preço médio anual recebido no estado. Da receita estimada, descontamos o custo municipal de referência.</p>
      <p>O saldo indica quanto sobrou ou faltou por hectare. A margem expressa esse saldo como percentual da receita.</p>
      <button onclick="jump(4)">Conhecer a cultura e a metodologia →</button></div>
      <div><h2>De onde vêm os dados</h2>
      <p><b>Conab</b> · Custos por município e tecnologia e preços recebidos pelos produtores.</p>
      <p><b>IBGE</b> · A Pesquisa Agrícola Municipal (PAM) fornece área e produção até 2025. Para 2026, usamos estimativas estaduais do LSPA de novembro distribuídas entre municípios, ainda em revisão.</p>
      <p><b>IPCA do IBGE</b> · Correção dos valores monetários para reais de 2025 nas séries corrigidas.</p></div></div>`;
  }
  function jump(i) {
    const changed = tab !== i;
    tab = i;
    if(changed) document.querySelector("header").scrollIntoView();
    document.querySelector(".intro").hidden = i===8;
    const guide = {
      1:["01","Onde se concentra a produção?",3,"Quanto custa produzir um hectare?"],
      3:["02","Quanto custa produzir um hectare?",5,"Quanto o produtor recebe por saca?"],
      5:["03","Quanto o produtor recebe por saca?",2,"A receita cobriu os custos?"],
      2:["04","A receita cobriu os custos?",0,"Como o resultado muda na sua lavoura?"],
      0:["05","Como o resultado muda na sua lavoura?",4,"Entenda os métodos e os limites"]
    };
    const step=guide[i];
    $("next").innerHTML=step ? button("A seguir &nbsp; / &nbsp; "+step[3]+" &nbsp; →","jump("+step[2]+")","forward") : "";
    if(i===8) $("other").innerHTML=opening();
    $("tabs").innerHTML = [8, 1, 3, 5, 2, 0, 4, 6, 7]
      .map((j) => button(labels[j], "jump(" + j + ")", j == i ? "active" : ""))
      .join("");
    $("sim").hidden = !!i;
    $("other").hidden = !i;
    $("tag").textContent = [
      "Planejamento · cenários editáveis",
      "Panorama nacional · produção",
      "Referências econômicas · CONAB",
      "Mapa de custos · CONAB",
      "Guia da soja",
      "Comercialização · saca de 60 kg",
      "Consulta e exportação",
      "Arquivos · exportação",
    ][i];
    $("headline").textContent = [
      "Quanto pode sobrar na colheita?",
      "A soja no Brasil",
      "A safra pagou os custos?",
      "Quanto custa produzir soja?",
      "Soja brasileira, mercado e metodologia",
      "Preços ao produtor",
      "Dados completos",
      "Baixar dados",
    ][i];
    if(step){
      $("headline").textContent=step[1];
      $("tag").textContent=step[0]+" / 05    ·    "+$("tag").textContent;
    }
    if(i===8) return;
    $("controls").innerHTML =
      (i == 1 || i == 2
        ? '<select aria-label="Safra" onchange="year=+this.value;jump(tab)">' +
          opt(
            (i == 1 ? seq(2000, 2026) : years).reverse(),
            i == 2 && year < 2020 ? 2026 : year,
            (t) => sf(t),
          ) +
          "</select>"
        : i == 3
          ? selector(
              "Safra",
              seq(1998, 2027).reverse(),
              cy,
              "cy=+this.value;changeCY()",
              sf,
            )
          : "");
    if (i == 2 && year < 2020) year = 2026;
    if (i === 0) calc();
    else
      $("other").innerHTML = [
        null,
        brasil,
        econ,
        costMap,
        about,
        prices,
        browse,
        downloads,
      ][i]();
  }
  function refill() {
    city = $("loc").value;
    let a = refs.find((t) => t[1] == city);
    ["cost", "price", "yield"].forEach(
      (id, i) => ($(id).value = a[3 + i].toFixed(2)),
    );
    $("ref").innerHTML =
      "2025/26 · " +
      a[2] +
      ". Preço médio da UF com dezembro estimado, produtividade municipal estimada e custo da CONAB. Substitua pelos seus números.";
    let b = D.c.find((t) => t[0] == 2027 && t[1] == city);
    $("costbtn").innerHTML = b
      ? button(
          "Usar custo 2026/27 · " + money(b[8]),
          "$('cost').value=" + b[8].toFixed(2) + ";calc()",
          "mini",
        )
      : "<small>Sem custo de 2026/27 nesta referência.</small>";
    calc();
  }
  function resetSim() {
    $("loc").value = "Sorriso";
    $("area").value = 100;
    $("start").value = "2026-10-15";
    $("days").value = 120;
    $("wait").value = 0;
    previous = null;
    shock = 10;
    openRisk = false;
    refill();
  }
  function remember() {
    previous = {
      name: $("loc").value,
      A: v("area"),
      P: v("price"),
      Y: v("yield"),
      C: v("cost"),
    };
    calc();
  }
  function calc() {
    let out = $("result");
    $("quick").innerHTML = "";
    if (
      [...document.querySelectorAll("aside input")].some(
        (t) => !t.checkValidity(),
      )
    ) {
      $("monthbtn").innerHTML = $("timing").innerHTML = "";
      out.innerHTML = note(
        "Confira os campos da lavoura. Use uma área e um custo maiores que zero e preencha a data.",
      );
      return;
    }
    let a = refs.find((t) => t[1] == $("loc").value),
      dt = new Date($("start").value + "T12:00Z");
    dt.setUTCDate(dt.getUTCDate() + v("days"));
    let sale = new Date(
        Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + v("wait"), 1),
      ),
      mi = sale.getUTCMonth();
    let monthly = D.m
      .filter(
        (t) =>
          t[0] == a[2] &&
          +t[1].slice(5, 7) == mi + 1 &&
          +t[1].slice(0, 4) <= 2025,
      )
      .sort((x, y) => x[1].localeCompare(y[1]))
      .slice(-3);
    priceHint = avg(monthly.map((t) => t[2]));
    $("timing").innerHTML =
      "Colheita em <b>" +
      dt.toLocaleDateString("pt-BR", { timeZone: "UTC" }) +
      "</b> · Venda em <b>" +
      months[mi] +
      "/" +
      sale.getUTCFullYear() +
      "</b>.<br>Média nominal de " +
      months[mi] +
      " em " +
      monthly.map((t) => t[1].slice(0, 4)).join(", ") +
      " na UF. Aplique se quiser testar esse preço histórico.";
    $("monthbtn").innerHTML = button(
      "Usar " + money(priceHint) + "/sc",
      "$('price').value=priceHint.toFixed(2);calc()",
      "mini",
    );
    let A = v("area"),
      P = v("price"),
      Y = v("yield"),
      C = v("cost"),
      R = P * Y,
      L = R - C,
      T = L * A,
      B = C / P,
      E = C / Y,
      scenarios = [
        ["Como planejei", P, Y, C],
        ["Preço menor", P * (1 - shock / 100), Y, C],
        ["Colheita menor", P, Y * (1 - shock / 100), C],
        ["Custo maior", P, Y, C * (1 + shock / 100)],
        [
          "Os três juntos",
          P * (1 - shock / 100),
          Y * (1 - shock / 100),
          C * (1 + shock / 100),
        ],
      ];
    $("quick").innerHTML =
      row("Saldo na área", signed(T)) +
      button(
        "Ver detalhes",
        "$('result').scrollIntoView({behavior:'smooth'})",
        "link",
      );
    let html =
      '<article class="hero ' +
      (T < 0 ? "loss" : "") +
      '">' +
      row(
        a[1] + " · " + a[2] + " &nbsp; / &nbsp; " + n(A) + " ha",
        T < 0
          ? "Faltaria para cobrir os custos"
          : T > 0
            ? "Sobraria após os custos"
            : "No equilíbrio",
      ) +
      "<strong class=big>" +
      money(Math.abs(T)) +
      "</strong><hr>" +
      stats(
        box("Resultado por hectare", money(L)),
        box("Margem sobre a venda", pct((100 * L) / R)),
        box(
          "Colheita total",
          n(A * Y, 1) + " sc",
          n(A * Y * 0.06, 1) + " toneladas",
        ),
      ) +
      "</article>";
    html += card(
      "Para pagar a conta",
      row("Venda de toda a colheita", money(A * R)) +
        rail((100 * R) / Math.max(R, C)) +
        row("Custo da lavoura", money(A * C)) +
        rail((100 * C) / Math.max(R, C), "gold") +
        "<div class=two>" +
        box(
          "Colheita mínima",
          P ? n(Math.ceil(B * 100) / 100) + " sc/ha" : "—",
        ) +
        box("Preço mínimo", Y ? money(Math.ceil(E * 100) / 100) + "/sc" : "—") +
        "</div>" +
        note(
          P && Y
            ? (L >= 0
                ? "Você pode colher até " +
                  n(Math.floor((Y - B) * 100) / 100) +
                  " sc/ha a menos"
                : "Para cobrir o custo faltam " +
                  n(Math.ceil((B - Y) * 100) / 100) +
                  " sc/ha") +
                " se vender a " +
                money(P) +
                " por saca."
            : "Sem colheita ou sem preço de venda, a receita é zero.",
        ) +
        button(
          previous ? "Atualizar cenário guardado" : "Guardar para comparar",
          "remember()",
          "chosen",
        ) +
        " <small>Altere os campos para comparar aqui.</small>" +
        (previous ? compare(previous, A, Y, P, C) : ""),
    );
    html += card(
      "E se a safra apertar?",
      "<p>Escolha o tamanho da mudança. Cada linha mostra quanto sobraria ou faltaria na área inteira.</p>" +
        [5, 10, 15, 20]
          .map((s) =>
            button(
              s + "%",
              "shock=" + s + ";calc()",
              s == shock ? "chosen" : "",
            ),
          )
          .join(" ") +
        table(
          ["Situação", "Preço/sc", "Sacas/ha", "Custo/ha", "Resultado total"],
          scenarios.map(([t, p, y, c]) => [
            t,
            money(p),
            n(y),
            money(c),
            signed(A * (p * y - c)),
          ]),
        ) +
        "<p>Na última linha, preço e colheita caem " +
        shock +
        "% cada, enquanto o custo aumenta " +
        shock +
        "%.</p>",
    );
    html +=
      "<details " +
      (openRisk ? "open" : "") +
      ' ontoggle="if(this.isConnected)openRisk=this.open"><summary>Em quantos cenários eu ficaria no prejuízo?</summary>' +
      risk(P, Y, C, A) +
      "</details><p>Valores nominais. Venda integral da produção. Inclua no custo os gastos adicionais que você tiver, como armazenagem e financiamento. As referências são arredondadas a centavos e centésimos de saca.</p>";
    out.innerHTML = html;
  }
  function compare(b, A, Y, P, C) {
    let t = b.A * (b.P * b.Y - b.C),
      u = A * (P * Y - C);
    return (
      "<hr>" +
      table(
        ["Cenário", "ha", "R$/sc", "sc/ha", "R$/ha de custo", "Resultado"],
        [
          [b.name + " · guardado", n(b.A), n(b.P), n(b.Y), n(b.C), signed(t)],
          [$("loc").value + " · atual", n(A), n(P), n(Y), n(C), signed(u)],
        ],
      ) +
      "<p>Diferença na área total &nbsp; " +
      signed(u - t) +
      " &nbsp; " +
      button("Limpar", "previous=null;calc()", "mini") +
      "</p>"
    );
  }
  function risk(P, Y, C, A) {
    let seed = 19,
      u = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
      f = () => 1 + ((u() + u() - 1) * shock) / 100,
      rs = Array.from(
        { length: 10000 },
        () => A * (P * Y * f() * f() - C * f()),
      ).sort((x, y) => x - y),
      bad = rs.filter((x) => x < 0);
    return (
      "<p>Teste ilustrativo com 10 mil combinações. Preço, colheita e custo podem subir ou cair até " +
      shock +
      "% cada. Mude o percentual acima para testar outro limite.</p><div class=answer>" +
      n(bad.length, 0) +
      " de 10.000 combinações deram prejuízo.</div><div class=dots>" +
      seq(1, 100)
        .map(
          (i) =>
            '<i class="' +
            (i <= Math.round(bad.length / 100) ? "red" : "") +
            '"></i>',
        )
        .join("") +
      "</div><small>Cada marca equivale a cerca de 100 testes. Terracota indica prejuízo.</small><hr>" +
      row("10% dos resultados ficaram abaixo de", money(rs[999])) +
      row("Metade ficou abaixo de", money(rs[4999])) +
      row("10% ficaram acima de", money(rs[8999])) +
      (bad.length
        ? row("Perda média quando houve prejuízo", money(-avg(bad)))
        : "") +
      note(
        "O percentual descreve os cenários escolhidos. Ele não mede a chance real de perda na fazenda.",
      ) +
      "<small>Monte Carlo com variações triangulares independentes, mais concentradas perto dos valores informados. Sorteio repetível, sem calibração climática.</small>"
    );
  }
  function total(t) {
    let a = D.br.filter((r) => r[0] == t);
    return [
      t,
      a.length,
      sum(a, 2),
      sum(a, 3),
      sum(a, 4),
      sum(a, 2) / 0.06 / sum(a, 4),
    ];
  }
  function chart(a) {
    let max = Math.max(...a.map((t) => t[1]));
    return (
      "<div class=chart>" +
      a
        .map(
          ([t, x]) =>
            "<div><small>" +
            n(x, 1) +
            '</small><i style="height:' +
            (x / max) * 130 +
            "px;background:" +
            "#175fc6" +
            '"></i><small>' +
            t +
            "</small></div>",
        )
        .join("") +
      "</div>"
    );
  }
  function brasil() {
    let t = total(year),
      b = total(year - 1),
      a = D.br.filter((x) => x[0] == year).sort((x, y) => y[2] - x[2]),
      delta = (j) =>
        year == 2000 ? "" : pct(100 * (t[j] / b[j] - 1)) + " vs. anterior",
      measure = (x) =>
        metric == 5 ? (x[4] ? x[2] / 0.06 / x[4] : null) : x[metric] / 1e6,
      unit =
        metric == 2
          ? "milhões t"
          : metric == 3
            ? "milhões ha"
            : "sc/ha colhido",
      max = Math.max(...a.map(measure)),
      keys = Object.keys(D.map);
    let html =
      (year == 2026
        ? note(
            "LSPA de novembro de 2026 · 22 UFs. ES e RN estão ausentes. A soma municipal ainda precisa ser conferida com o levantamento estadual. Inclui os dois registros pendentes com produção zero.",
          )
        : "") +
      "<article>" +
      stats(
        box("Produção", n(t[2] / 1e6) + " mi t", delta(2)),
        box("Área plantada", n(t[3] / 1e6) + " mi ha", delta(3)),
        box("Rendimento por área colhida", n(t[5]) + " sc/ha", delta(5)),
      ) +
      "</article>";
    let map =
      geo(
        a.map((x) => [x[1], measure(x)]),
        bu,
        false,
        unit,
      ) +
      selector("UF", states, bu, "choose(this.value,false)") +
      '<div id="readout">' +
      prodRead() +
      "</div>";
    html +=
      "<div class=pair>" +
      card(
        "Produção · selecione uma UF",
        [
          [2, "Produção"],
          [3, "Área"],
          [5, "Rendimento"],
        ]
          .map(([j, l]) =>
            button(
              l,
              "metric=" + j + ";jump(1)",
              metric === j ? "chosen mini" : "mini",
            ),
          )
          .join(" ") +
          map +
          "<small>Claro → escuro · de 0 a " +
          n(max) +
          " " +
          unit +
          ". Cinza indica ausência. Clique em uma UF para ver os valores.</small>",
      ) +
      card(
        "Onde se concentra a produção?",
        "<p>Os cinco maiores estados somam " +
          pct((sum(a.slice(0, 5), 2) / t[2]) * 100) +
          " do volume registrado em " +
          sf(year) +
          ".</p>" +
          a
            .slice(0, 7)
            .map(
              (x) =>
                row(
                  x[1] + " · " + n(x[2] / 1e6) + " mi t",
                  pct((x[2] / t[2]) * 100),
                ) + rail((100 * x[2]) / a[0][2]),
            )
            .join("") +
          "<small>Barras em relação ao maior produtor.</small>",
      ) +
      "</div>";
    if (year > 2000) {
      let da = ((t[3] - b[3]) * b[2]) / b[3],
        dy = t[2] - b[2] - da;
      html += card(
        "A mudança veio da área ou do rendimento?",
        stats(
          box("Variação total", n((t[2] - b[2]) / 1e6) + " mi t"),
          box("Efeito da área", n(da / 1e6) + " mi t"),
          box("Efeito do rendimento", n(dy / 1e6) + " mi t"),
        ) +
          "<p>Primeiro variamos a área plantada mantendo o rendimento anterior. Depois aplicamos o novo rendimento por hectare plantado à área atual. A cobertura territorial pode variar entre anos.</p>",
      );
    }
    return (
      html +
      card(
        "Produção até " + sf(year) + " · milhões de toneladas",
        chart(
          seq(Math.max(2000, year - 7), year).map((t) => [
            t,
            total(t)[2] / 1e6,
          ]),
        ) + "<small>Ano da colheita.</small>",
      ) +
      "<details><summary>Consultar as " +
      a.length +
      " UFs com registro</summary>" +
      table(
        [
          "UF",
          "Produção (t)",
          "Plantio (ha)",
          "Colheita (ha)",
          "sc/ha colhido",
        ],
        a.map((x) => [
          x[1],
          n(x[2], 0),
          n(x[3], 0),
          n(x[4], 0),
          n(x[2] / 0.06 / x[4]),
        ]),
      ) +
      "</details>"
    );
  }
  let fixed = false;
  function econ() {
    let eligible = D.r.filter(
        (t) =>
          !fixed ||
          D.r.filter((q) => q[1] == t[1] && q[13] == t[13]).length == 7,
      ),
      a = eligible.filter((x) => x[0] == year),
      b = a.filter((x) => x[6] < 0),
      safe = a.filter((t) => t[11] > 0).length,
      neg = a.filter((t) => t[12] < 0).length;
    return (
      row(
        button(
          "Todas as referências",
          "fixed=false;jump(2)",
          fixed ? "" : "chosen",
        ) +
          " " +
          button(
            "Mesmas 15 nas sete safras",
            "fixed=true;jump(2)",
            fixed ? "chosen" : "",
          ),
        sf(year),
      ) +
      note(
        "Os municípios deste recorte somam " +
          pct((100 * sum(a, 10)) / total(year)[2]) +
          " da produção da base em " +
          sf(year) +
          ". A rentabilidade descreve as referências da CONAB. Não extrapole para todos os produtores brasileiros.",
      ) +
      "<article>" +
      stats(
        box("Referências analisadas", a.length),
        box("Com saldo positivo", a.filter(t=>t[6]>0).length),
        box(
          "Com prejuízo",
          b.length,
          pct((100 * b.length) / a.length) + " das referências",
        ),
      ) +
      "</article><div class=pair>" +
      card(
        "Quantas ficaram no prejuízo?",
        years
          .map((t) => {
            let s = eligible.filter((x) => x[0] == t),
              k = s.filter((x) => x[6] < 0).length;
            return (
              row(
                sf(t),
                k + " de " + s.length + " · " + pct((100 * k) / s.length),
              ) + rail((100 * k) / s.length, "red")
            );
          })
          .join("") +
          "<small>Para comparar ao longo do tempo, use as mesmas 15 referências.</small>",
      ) +
      card(
        "Vender melhor teria bastado?",
        "<p>Mantendo custos e produção, testamos os preços mensais extremos observados na UF.</p>" +
          box("Sobraria até no menor preço", safe + " de " + a.length) +
          rail((100 * safe) / a.length) +
          box(
            "Dependeria do preço de venda",
            a.length - safe - neg + " de " + a.length,
          ) +
          rail((100 * (a.length - safe - neg)) / a.length, "gold") +
          box("Faltaria até no maior preço", neg + " de " + a.length) +
          rail((100 * neg) / a.length, "red") +
          "<small>Usamos o sinal estrito do saldo. Em 2026, dezembro estimado fica fora dos extremos.</small>",
      ) +
      "</div>" +
      card(
        "Detalhes de " + sf(year),
        "<p>Valores nominais por referência. A margem indica a parcela da receita que sobra após os custos.</p>" +
          table(
            [
              "Referência",
              "Custo/ha",
              "Venda/sc",
              "sc/ha plantado",
              "Saldo/ha",
              "Margem",
              "Equilíbrio/sc",
            ],
            a.map((t) => [
              t[1] + " · " + t[2],
              money(t[3]),
              money(t[4]),
              n(t[5]),
              signed(t[6]),
              pct(t[7]),
              money(t[8]),
            ]),
          ),
      )
    );
  }
  function about() {
    const doc = new DOMParser().parseFromString(guideHTML,"text/html");
    const guide=doc.querySelector(".manual");
    guide.querySelectorAll(".index a").forEach(link=>{
      const id=link.hash.slice(1);
      link.setAttribute("onclick","document.getElementById('"+id+"').scrollIntoView();return false");
    });
    return '<div class="tools"><button class="forward" onclick="downloadGuide()">Baixar guia completo (HTML) ↓</button></div>'+guide.outerHTML;
  }
  const states = Object.keys(D.map).sort(),
    selector = (label, list, selected, act, fn = (x) => x) =>
      '<select aria-label="' +
      label +
      '" onchange="' +
      act +
      '">' +
      opt(list, selected, fn) +
      "</select>";
  const DB = D.tables.map((obj) => {
    let ks = Object.keys(obj);
    return Array.from({ length: obj[ks[0]][1].length }, (_, i) => {
      let t = {};
      for (let k of ks) {
        let [vs, ids] = obj[k];
        t[k] = vs === null ? ids[i] : (vs[ids[i]] ?? null);
      }
      return t;
    });
  });
  const [COST, PRICE, PROD, RENT, MONTH] = DB,
    ufNames = {
      AC: "Acre",
      AL: "Alagoas",
      AP: "Amapá",
      AM: "Amazonas",
      BA: "Bahia",
      CE: "Ceará",
      DF: "Distrito Federal",
      ES: "Espírito Santo",
      GO: "Goiás",
      MA: "Maranhão",
      MT: "Mato Grosso",
      MS: "Mato Grosso do Sul",
      MG: "Minas Gerais",
      PA: "Pará",
      PB: "Paraíba",
      PR: "Paraná",
      PE: "Pernambuco",
      PI: "Piauí",
      RJ: "Rio de Janeiro",
      RN: "Rio Grande do Norte",
      RS: "Rio Grande do Sul",
      RO: "Rondônia",
      RR: "Roraima",
      SC: "Santa Catarina",
      SP: "São Paulo",
      SE: "Sergipe",
      TO: "Tocantins",
    };
  let bu = "MT",
    cu = "MT",
    cy = 2026,
    ci = 0,
    pu = "MT",
    py = 2026,
    real = false,
    group = "custo_total";
  let groups = {
    custo_total: "Custo total",
    fertilizantes: "Fertilizantes",
    sementes: "Sementes",
    quimicos: "Químicos",
    operacional: "Operacional",
    outros: "Outros",
  };
  const xy = {
    SP: [306, 340],
    SE: [439, 198],
    PR: [270, 367],
    AP: [263, 56],
    SC: [279, 399],
    RN: [449, 143],
    CE: [416, 135],
    PA: [258, 117],
    DF: [314, 261],
    AC: [58, 186],
    MS: [230, 319],
    RJ: [378, 336],
    MT: [218, 222],
    TO: [311, 186],
    PI: [378, 165],
    ES: [400, 306],
    RS: [246, 433],
    AL: [450, 187],
    AM: [117, 118],
    GO: [287, 267],
    RR: [150, 50],
    BA: [384, 233],
    MA: [342, 142],
    MG: [347, 296],
    PB: [451, 158],
    PE: [433, 173],
    RO: [130, 204],
  };
  function geo(pairs, selected, cost, unit) {
    let values = Object.fromEntries(pairs),
      vs = pairs.map((t) => t[1]).filter(Number.isFinite),
      max = Math.max(...vs),
      min = cost ? Math.min(...vs) : 0;
    return (
      '<div class=mapnote>Toque em um estado ou escolha a UF na lista.</div><svg viewBox="-6 -5 490 495" aria-label="Mapa por UF">' +
      states
        .slice()
        .sort((a, b) => D.map[b].length - D.map[a].length)
        .map((k) => {
          let z = values[k],
            has = Number.isFinite(z),
            l = has
              ? 90 - 66 * Math.sqrt(Math.max(0, (z - min) / (max - min || 1)))
              : 0,
            desc =
              ufNames[k] +
              " · " +
              (has
                ? (cost ? money(z) : n(z, 3)) + " " + unit
                : "sem referência");
          return (
            '<path tabindex="0" role="button" aria-label="' +
            desc +
            '" aria-pressed="' +
            (k == selected) +
            '" data-k="' +
            k +
            '" d="' +
            D.map[k] +
            '" fill="' +
            (has ? "hsl(215,75%," + l + "%)" : "#e4e8f0") +
            '" stroke="white" stroke-width="1.4" onclick="choose(\'' +
            k +
            "'," +
            cost +
            ")\" onkeydown=\"if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click?this.click():choose('" +
            k +
            "'," +
            cost +
            ') }"><title>' +
            desc +
            "</title></path>"
          );
        })
        .join("") +
      '<path id="border" style="pointer-events:none" fill="none" stroke="#0b1c45" stroke-width="3" d="' +
      D.map[selected] +
      '"/>' +
      states
        .map(
          (k) =>
            '<text x="' +
            xy[k][0] +
            '" y="' +
            xy[k][1] +
            '" style="pointer-events:none;font:bold 10px Plex;paint-order:stroke;stroke:#ffffffcb;stroke-width:2.5px" text-anchor="middle" dominant-baseline="middle" fill="#163832">' +
            k +
            "</text>",
        )
        .join("") +
      "</svg>" +
      (cost
        ? "<p>" +
          money(min) +
          " <span class=scale></span> " +
          money(max) +
          " por ha · cinza sem referência utilizável.</p>"
        : "")
    );
  }
  function choose(k, cost) {
    if (cost) {
      cu = k;
      ci = 0;
    } else bu = k;
    $("border").setAttribute("d", D.map[k]);
    document
      .querySelectorAll("[data-k]")
      .forEach((el) => el.setAttribute("aria-pressed", el.dataset.k === k));
    document.querySelector('select[aria-label="UF"]').value = k;
    $("readout").innerHTML = cost ? costRead() : prodRead();
    if (window.innerWidth < 900 && $("readout").scrollIntoView)
      $("readout").scrollIntoView({ block: "nearest" });
  }
  function prodRead() {
    let a = D.br.find((t) => t[0] == year && t[1] == bu),
      h = "<h3>" + ufNames[bu] + " · " + sf(year) + "</h3>";
    return (
      "<div class=pick aria-live=polite>" +
      h +
      (a
        ? row("Produção", n(a[2], 0) + " t") +
          row("Parcela do total", pct((a[2] * 100) / total(year)[2])) +
          row("Área plantada", n(a[3], 0) + " ha") +
          row("Área colhida", n(a[4], 0) + " ha") +
          row("Rendimento colhido", n(a[2] / 0.06 / a[4]) + " sc/ha") +
          button("Consultar municípios", "drill(2,bu,year)", "mini")
        : "Sem registro para esta safra.") +
      "</div>"
    );
  }
  function pool() {
    return COST.filter(
      (t) => t.ano_colheita == cy && t.status_integridade == "APROVADO",
    );
  }
  function field(g) {
    return g + (real ? "_real" : "") + "_ha";
  }
  function changeCY() {
    if (!pool().some((t) => t.uf == cu)) cu = pool()[0].uf;
    ci = 0;
    if (cy < 2006 || cy == 2027) real = false;
    jump(3);
  }
  function costMap() {
    let a = pool(),
      pairs = [];
    for (let k of states) {
      let rows = a
        .filter((t) => t.uf == k)
        .map((t) => t[field(group)])
        .filter(Number.isFinite);
      if (rows.length) pairs.push([k, avg(rows)]);
    }
    return (
      "<div class=pair>" +
      card(
        "Custo por hectare",
        selector(
          "Componente",
          Object.keys(groups),
          group,
          "group=this.value;jump(3)",
          (k) => groups[k],
        ) +
          " " +
          selector(
            "Valores",
            cy >= 2006 && cy <= 2026 ? [0, 1] : [0],
            +real,
            "real=!!+this.value;jump(3)",
            (k) => (k ? "R$ de 2025" : "R$ nominais"),
          ) +
          geo(pairs, cu, true, "/ha") +
          "<small>" +
          a.length +
          " referências aprovadas · " +
          pairs.length +
          " UFs. Cor pela média simples das referências da UF, sem ponderação por área. Não representa o custo de todas as propriedades." +
          (cy == 2026 && real ? " IPCA provisório." : "") +
          "</small>",
      ) +
      "<div><article>" +
      selector("UF", states, cu, "choose(this.value,true)", (k) => ufNames[k]) +
      "<div id=readout>" +
      costRead() +
      "</div></article></div></div>" +
      card(
        "Referências de " + sf(cy),
        table(
          ["Município", "UF", "Plantio", groups[group] + " /ha", "Total /ha"],
          a.map((t) => [
            button(t.municipio, "focusCost(" + COST.indexOf(t) + ")", "link"),
            t.uf,
            t.plantio,
            money(t[field(group)]),
            money(t[field("custo_total")]),
          ]),
        ) +
          "<p>ND indica tecnologia não informada. Referências bloqueadas continuam disponíveis em Dados.</p>",
      )
    );
  }
  function focusCost(i) {
    let t = COST[i];
    choose(t.uf, true);
    ci = pool()
      .filter((a) => a.uf == cu)
      .indexOf(t);
    $("readout").innerHTML = costRead();
    $("readout").scrollIntoView({ block: "center" });
  }
  function costRead() {
    let a = pool().filter((t) => t.uf == cu),
      h =
        "<div class=pick aria-live=polite><h3>" +
        ufNames[cu] +
        " · " +
        sf(cy) +
        "</h3>";
    if (!a.length)
      return h + "Sem referência aprovada para esta UF e safra.</div>";
    let b = a[ci] || a[0],
      c = b[field("custo_total")],
      z = a.map((t) => t[field(group)]);
    return (
      h +
      row(groups[group] + " · " + a.length + " ref.", money(avg(z)) + "/ha") +
      (a.length > 1
        ? "<small>De " +
          money(Math.min(...z)) +
          " a " +
          money(Math.max(...z)) +
          "/ha</small>"
        : "") +
      "</div>" +
      selector(
        "Referência",
        a.map((t, i) => i),
        ci,
        "ci=+this.value;$('readout').innerHTML=costRead()",
        (i) => a[i].municipio + " · " + a[i].plantio,
      ) +
      box(
        "Custo total por hectare",
        money(c),
        real ? "Em reais de 2025" : "Valor nominal",
      ) +
      "<hr>" +
      Object.keys(groups)
        .slice(1)
        .map(
          (k) =>
            row(
              groups[k],
              money(b[field(k)]) + " · " + pct((100 * b[field(k)]) / c),
            ) + rail((100 * b[field(k)]) / c),
        )
        .join("") +
      button(
        "Histórico municipal",
        "drill(0,cu,0," + b.code_muni + ")",
        "mini",
      ) +
      (names.includes(b.municipio)
        ? " " +
          button(
            "Testar este custo",
            "useCost(" + COST.indexOf(b) + ")",
            "mini chosen",
          )
        : "")
    );
  }
  function useCost(i) {
    let b = COST[i];
    $("loc").value = b.municipio;
    refill();
    $("cost").value = b[field("custo_total")].toFixed(2);
    $("ref").innerHTML +=
      " <b>Custo importado de " +
      sf(cy) +
      " · " +
      b.plantio +
      (real ? " em R$ de 2025" : " nominal") +
      ". Confira a compatibilidade com o preço.</b>";
    jump(0);
    window.scrollTo(0, 0);
  }
  function prices() {
    let a = PRICE.filter((t) => t.uf == pu),
      b = a.find((t) => t.ano_colheita == py),
      m = MONTH.filter((t) => t.uf == pu && t.periodo.startsWith(String(py))),
      get = (i) => m.find((t) => +t.periodo.slice(5, 7) == i)?.preco_saca_60kg,
      calc = b.status_preco == "PROVISORIO",
      z = seq(1, 12).map((i) =>
        i == 12 && calc ? avg([get(9), get(10), get(11)]) : get(i),
      );
    return (
      "<article>" +
      row(
        selector(
          "Estado",
          PRICE.map((t) => t.uf).filter((k, i, a) => a.indexOf(k) == i),
          pu,
          "pu=this.value;jump(5)",
          (k) => ufNames[k],
        ),
        selector("Ano", years, py, "py=+this.value;jump(5)"),
      ) +
      stats(
        box("Média anual por saca", money(b.preco_medio_sc), calc ? "11 meses observados e dezembro estimado" : b.status_preco),
        box("Menor observado", money(b.preco_minimo_sc)),
        box("Maior observado", money(b.preco_maximo_sc)),
      ) +
      "<small>" +
      b.qtd_meses_observados +
      " meses observados · " +
      (calc
        ? "Dezembro estimado pela média de setembro a novembro."
        : "Sem média anual quando faltam meses.") +
      "</small></article><div class=pair>" +
      card(
        "Venda por mês · " + py,
        z
          .map(
            (x, i) =>
              row(
                months[i] + (i == 11 && calc ? " · estimativa" : ""),
                money(x),
              ) +
              rail(
                (100 * (x || 0)) /
                  (Math.max(...z.filter(Number.isFinite)) || 1),
                i == 11 && calc ? "gold" : "",
              ),
          )
          .join(""),
      ) +
      card(
        "Histórico da UF",
        table(
          ["Ano", "Nominal", "R$ de 2025", "Meses"],
          a.map((t) => [
            t.ano_colheita,
            money(t.preco_medio_sc),
            money(t.preco_medio_real_sc),
            t.qtd_meses_observados,
          ]),
        ) +
          "<p>Preço recebido pelo produtor em sacas de 60 kg. IPCA provisório em 2026. Traços indicam valores indisponíveis.</p>" +
          button("Abrir cotações mensais", "drill(4,pu,0)", "mini"),
      ) +
      "</div>"
    );
  }
  const titles = [
      "G01 · Custos",
      "G02 · Preços anuais",
      "G03 · Produção",
      "G04 · Rentabilidade",
      "Preços mensais",
    ],
    statusKeys = [
      "status_integridade",
      "status_preco",
      "status_integridade",
      "tipo_analise",
      "nivel_comercializacao",
    ],
    norm = (x) =>
      String(x ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase(),
    esc = (x) =>
      String(x)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
  let ds = 2,
    dfu = "",
    dfy = 0,
    dfs = "",
    dfq = "",
    pg = 0,
    filtered = [];
  function drill(i, u = "", t = 0, q = "") {
    ds = i;
    dfu = u;
    dfy = t;
    dfs = "";
    dfq = String(q);
    pg = 0;
    jump(6);
    window.scrollTo(0, 0);
  }
  function yearOf(t) {
    return t.ano_colheita || Number(t.periodo.slice(0, 4));
  }
  function browse() {
    let a = DB[ds],
      uni = (f) => [...new Set(a.map(f))].sort();
    return (
      "<article>" +
      selector(
        "Tabela",
        seq(0, 4),
        ds,
        "drill(+this.value)",
        (i) => titles[i] + " · " + n(DB[i].length, 0) + " linhas",
      ) +
      "<p>Todos os campos originais, inclusive pendências. Deslize a tabela na horizontal para ver mais colunas. Traço indica campo vazio.</p><div class=filters><label>UF" +
      selector(
        "Filtro UF",
        ["", ...uni((t) => t.uf)],
        dfu,
        "dfu=this.value;refresh(0)",
        (k) => k || "Todas",
      ) +
      "</label><label>" +
      (ds == 4 ? "Ano" : "Safra") +
      selector(
        "Filtro temporal",
        [0, ...uni(yearOf).reverse()],
        dfy,
        "dfy=+this.value;refresh(0)",
        (t) => (t ? (ds == 4 ? t : sf(t)) : "Todas"),
      ) +
      "</label><label>Classificação" +
      selector(
        "Classificação",
        ["", ...uni((t) => t[statusKeys[ds]])],
        dfs,
        "dfs=this.value;refresh(0)",
        (k) => k || "Todas",
      ) +
      '</label><label>Município ou código<input value="' +
      esc(dfq) +
      '" oninput="dfq=this.value;refresh(0)" ' +
      ([1, 4].includes(ds) ? "disabled" : "") +
      "></label>" +
      button("Limpar", "drill(ds)", "mini") +
      "</div><div id=grid>" +
      grid() +
      "</div></article>"
    );
  }
  function refresh(i) {
    pg = i;
    $("grid").innerHTML = grid();
  }
  function grid() {
    let a = DB[ds],
      keys = Object.keys(a[0]),
      s = norm(dfq.trim());
    filtered = a.filter(
      (t) =>
        (!dfu || t.uf == dfu) &&
        (!dfy || yearOf(t) == dfy) &&
        (!dfs || t[statusKeys[ds]] == dfs) &&
        (!s || norm(t.municipio).includes(s) || norm(t.code_muni).includes(s)),
    );
    let last = Math.max(0, Math.ceil(filtered.length / 40) - 1);
    pg = Math.min(last, Math.max(pg, 0));
    let first = ["municipio", "uf", "safra", "periodo", statusKeys[ds]].filter(
      (k) => keys.includes(k),
    );
    keys = [...first, ...keys.filter((k) => !first.includes(k))];
    return (
      row(
        "<p>" +
          n(filtered.length, 0) +
          " linhas · " +
          keys.length +
          " colunas</p>",
        button("Baixar seleção em CSV", "exportCSV()", "chosen mini"),
      ) +
      row(
        button("Anterior", "refresh(pg-1)", "mini"),
        "Página " +
          (pg + 1) +
          " de " +
          (last + 1) +
          " " +
          button("Próxima", "refresh(pg+1)", "mini"),
      ) +
      table(
        keys,
        filtered
          .slice(pg * 40, pg * 40 + 40)
          .map((t) => keys.map((k) => (t[k] == null ? "—" : esc(t[k])))),
      )
    );
  }
  function exportCSV() {
    let keys = Object.keys(DB[ds][0]),
      cell = (x) => '"' + String(x ?? "").replaceAll('"', '""') + '"',
      lines = [keys.join(";")];
    for (let t of filtered)
      lines.push(
        keys
          .map((k) =>
            cell(
              typeof t[k] == "number" ? String(t[k]).replace(".", ",") : t[k],
            ),
          )
          .join(";"),
      );
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\ufeff" + lines.join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    a.download =
      ["custos", "precos", "producao", "rentabilidade", "precos_mensais"][ds] +
      ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  $("loc").onchange = refill;
  document.querySelectorAll("aside input").forEach((x) => (x.oninput = calc));
  resetSim();
  const saved=window.sojaState;
  window.captureSoja=()=>({tab,year,metric,bu,cu,cy,ci,pu,py,real,group,fixed,ds,dfu,dfy,dfs,dfq,pg,shock,previous,openRisk,values:Object.fromEntries([...document.querySelectorAll("aside input,#loc")].map(e=>[e.id,e.value]))});
  if(saved){
    ({year,metric,bu,cu,cy,ci,pu,py,real,group,fixed,ds,dfu,dfy,dfs,dfq,pg,shock,previous,openRisk}=saved);
    $("loc").value=saved.values.loc; refill();
    for(const [k,v] of Object.entries(saved.values)) $(k).value=v;
    calc();
  }
  jump(saved?.tab??8);
  function downloads(){return catalogue(false)}
  Object.assign(window, {
    jump,
    refill,
    resetSim,
    remember,
    calc,
    compare,
    risk,
    total,
    chart,
    brasil,
    econ,
    about,
    geo,
    choose,
    prodRead,
    pool,
    field,
    changeCY,
    costMap,
    focusCost,
    costRead,
    useCost,
    prices,
    drill,
    yearOf,
    browse,
    refresh,
    grid,
    exportCSV,
    downloads,
    $,
    DB,
  });
  Object.defineProperty(window, "tab", {
    get: () => tab,
    set: (x) => (tab = x),
    configurable: true,
  });
  Object.defineProperty(window, "year", {
    get: () => year,
    set: (x) => (year = x),
    configurable: true,
  });
  Object.defineProperty(window, "city", {
    get: () => city,
    set: (x) => (city = x),
    configurable: true,
  });
  Object.defineProperty(window, "shock", {
    get: () => shock,
    set: (x) => (shock = x),
    configurable: true,
  });
  Object.defineProperty(window, "previous", {
    get: () => previous,
    set: (x) => (previous = x),
    configurable: true,
  });
  Object.defineProperty(window, "priceHint", {
    get: () => priceHint,
    set: (x) => (priceHint = x),
    configurable: true,
  });
  Object.defineProperty(window, "metric", {
    get: () => metric,
    set: (x) => (metric = x),
    configurable: true,
  });
  Object.defineProperty(window, "openRisk", {
    get: () => openRisk,
    set: (x) => (openRisk = x),
    configurable: true,
  });
  Object.defineProperty(window, "fixed", {
    get: () => fixed,
    set: (x) => (fixed = x),
    configurable: true,
  });
  Object.defineProperty(window, "bu", {
    get: () => bu,
    set: (x) => (bu = x),
    configurable: true,
  });
  Object.defineProperty(window, "cu", {
    get: () => cu,
    set: (x) => (cu = x),
    configurable: true,
  });
  Object.defineProperty(window, "cy", {
    get: () => cy,
    set: (x) => (cy = x),
    configurable: true,
  });
  Object.defineProperty(window, "ci", {
    get: () => ci,
    set: (x) => (ci = x),
    configurable: true,
  });
  Object.defineProperty(window, "pu", {
    get: () => pu,
    set: (x) => (pu = x),
    configurable: true,
  });
  Object.defineProperty(window, "py", {
    get: () => py,
    set: (x) => (py = x),
    configurable: true,
  });
  Object.defineProperty(window, "real", {
    get: () => real,
    set: (x) => (real = x),
    configurable: true,
  });
  Object.defineProperty(window, "group", {
    get: () => group,
    set: (x) => (group = x),
    configurable: true,
  });
  Object.defineProperty(window, "ds", {
    get: () => ds,
    set: (x) => (ds = x),
    configurable: true,
  });
  Object.defineProperty(window, "dfu", {
    get: () => dfu,
    set: (x) => (dfu = x),
    configurable: true,
  });
  Object.defineProperty(window, "dfy", {
    get: () => dfy,
    set: (x) => (dfy = x),
    configurable: true,
  });
  Object.defineProperty(window, "dfs", {
    get: () => dfs,
    set: (x) => (dfs = x),
    configurable: true,
  });
  Object.defineProperty(window, "dfq", {
    get: () => dfq,
    set: (x) => (dfq = x),
    configurable: true,
  });
  Object.defineProperty(window, "pg", {
    get: () => pg,
    set: (x) => (pg = x),
    configurable: true,
  });
  Object.defineProperty(window, "filtered", {
    get: () => filtered,
    set: (x) => (filtered = x),
    configurable: true,
  });
}
