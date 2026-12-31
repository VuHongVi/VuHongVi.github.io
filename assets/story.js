/* The story chart: one picture that changes as the reader scrolls through seven steps.
   Bars, bands and lines are plain divs that move from one shape to the next.
   The dots of step 1 are drawn on a canvas. All numbers are the published results of the project. */
(() => {
  const plot = document.getElementById("plot");
  if (!plot) return;
  const root = document.documentElement, en = root.lang === "en", say = (vi, e) => en ? e : vi;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- numbers ---------- */
  const REGRESSION = [6.44, 3.91, 3.27], MEASURED = [2.16, 2.49, 2.08], BREAK_EVEN = 2.5;
  // weeks from the cut, change in net sales, low, high
  const STUDY = [[-8, -0.115, -0.182, -0.045], [-7, -0.053, -0.131, 0.028], [-6, -0.026, -0.093, 0.032], [-5, 0.007, -0.06, 0.075], [-4, 0.02, -0.021, 0.07], [-3, 0.002, -0.044, 0.058], [-2, 0.009, -0.028, 0.047], [-1, -0.059, -0.106, -0.009], [0, -0.104, -0.158, -0.046], [1, -0.18, -0.227, -0.135], [2, -0.167, -0.222, -0.114], [3, -0.179, -0.239, -0.111], [4, -0.124, -0.19, -0.043], [5, -0.155, -0.223, -0.072], [6, -0.185, -0.236, -0.124], [7, -0.172, -0.237, -0.103]];
  // share of the total gain, one number per shop, largest first
  const SHARE = [30.52, 11.31, 8.23, 6.41, 6.14, 4.82, 4.43, 2.83, 2.18, 1.94, 1.89, 1.67, 1.4, 1.32, 1.04, 1.01, 0.96, 0.95, 0.93, 0.9, 0.81, 0.79, 0.67, 0.63, 0.59, 0.43, 0.37, 0.34, 0.33, 0.28, 0.26, 0.24, 0.24, 0.23, 0.22, 0.21, 0.21, 0.2, 0.18, 0.18, 0.18, 0.14, 0.11, 0.11, 0.11, 0.1, 0.09, 0.09, 0.09, 0.08, 0.08, 0.06, 0.05, 0.04, 0.04, 0.04, 0.03, 0.03, 0.03, 0.03, 0.03, 0.02, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.004, 0.004];
  const RULES = [[46338, 10033, 95792], [8942, -9060, 20799], [-31236, -134348, 63392]];
  // weeks of the test, chance to see a 30% drop, net sales at risk
  const TESTS = [[2, 87.6, 108643], [4, 93.1, 217287], [6, 96.7, 325930], [8, 97.3, 434574]];
  // 2,708 shop months, two bytes each: ad spend and net sales on log scales
  const MONTHS = "lX7Br8Gtv6a4qbGls6i1rLquvq3BscGww7HKuMq4xq/CrsGyxbPLtMq0y7jJs8eyyrHPuMq1wq3DtMOtv6zArb2svKjHrLmnsqnDtr+vw6+9rJmMoX6feZ56nn+dfZ18p36ifaR9s46ykKuAo36phad/qIGpeaZ/roapgaqBs5OzjrCCr4Kuhq2Cr4GpgaqBqoKugap+t5OzkLOFsIO0jLCCrISrhquDqoOmgK95vJC1irV+r4Oqg6p+soPDmtKr1bDcuNm13LbiveK+5cHjveK+4Lzbt9651rPeuuC64r7nw+jG6MLoxObE6MXlw+TC4r3lweXA5MPoxezJ6MXqyOXF5sfkxOfG4sLnx+bD5cHXw8zGxcPCxL6+n52FhKuhraCpo6qmraavpcO2w7u/tsK2xrvBusG7wLrEu8W+xL3HvsrJzs3Lv8u8y8HOwdnE2cLWwtLA1L/ZwN/S5dTRwWN7a4FwpW+NcJZsl3GXaZJihWWQbIpsh2mPaYlrh2uGboNwh5ONl4aAeZeBn4WngpeJmHyae6WIpYamiaGGnYKhep+Cn4Slg5qEoIGhhaaIn4Wji5mImYKVfpuFnH+Ue5WOoZyhm6SfpJ+5rLGor6Cpma+lr6Guo6mcp56poaujqaO6r72psaKnnq2iqaCqpKucqqChnqihq6C6sLOprZ6pnaqdpZumn6mZraCqmqmdrJi8qbqhsZesmLCZpJiwnnhhNXY8fmCJF4t2ioaClIiUipqMnJKgj5+QmY6ZjZaMlIeUk5WNoI2hjayVq5WtkrKdrJipk66TpoelkrOVspKzl6aco6CrpLGrs6m3p7SltqW8qLCjoaSpoKmkrKussqmroKmlq6inovuwrLGwuLSzqrCtr6Svq6+rtbG0s7q2s6W8r7uywre+rLGuuKa5r7qvva/AtcK4p6S5qr2uwLKwprWqsKeZip6Zo5mikKWLn4WhgaCApIaXd5h5p4Ssi7mbuJu0lK+KpoSlgaODoHiceJx0o4G0krWbtZupjaGCnoGZdaJ7oXSMfop0noCrh7OUtpuui6mDq4idf5N4vZq9nL6fwKbBoryeu565nbyfuJq5m7abuKClnqSenJ2hnqGVoZGgkKGSnoibiJKJl4ylkKyVs5q3lLeRt5K2kLeQrI6qjqqQr5ipmG1Yo3u2j7iSuJi7nL+svZe/oMCavJ27nbyevJy6mbuTu5m6nrusup+0mLqfvJzAosGfv5e9l72Zvp/Cn8qvxqbDn8Sfx6DHnb2Tf1WshK2FrX24hbeDsX+xhMGVx5vJodKfxpnOoMyczJzHl7uMwpXIm86hz6HYqtis16vXqtan0qHGmb6Pv5PElM6d2abWoYppoIKoiq+RrI6ag6WGqoaviaGDrIm9lLqRuZHDoMekwpyzkLuVuJO9mL+Zv5i+mL2VuJrEpsGlvJ28m76du5i+mYxjk4CzoLOUsJOvk7OXwaW7mbyZvJi7lr2gupfDp72ZvJW6mLeZxK23nrugt5m2mbqmsJrCrKyStJW1mLmhwqmUep10oHeYcphplm2OapJtmWqmdrSHqoezi6V9qYKme554nnOedJ51nHeqgLGGooiGhpqUlZOkorKttrG5trm6t62to7GnrqKmmp2Tq6C2qbmuwLXHwdDExbS4p7intqSql7Z7x5PTn+K25bjMlsqVx5C7hK98uIHBg8KIwYTNmcyalHPHqcGovJi9nMKdxKHCocWjxqHIocGdxZ3Stc6zwJ3JocqhyKXFosKvxKzLrsSsyLHFsMivz7bLt8u3zL7NwcW7yLnLt8q4wa+VdauBqIGkgrGQrI+ji6mGronArMajupKvjK2HrYeuiK2QrZWni6GEtoy1ibV/rnmmeJuHqn20eaWFso2rg6mCroiuh6qDpn6BhX96eYJ7hX5/en53gHp6eXx2enKFe3x7hoV+oH6qgK2FrYSrhLCCuIi5i7KDsIayjbOKsouzirWPt5C3jLKHqZGtia6Hsoi1lriOuI+2jbqQvpG4hsGa0qfRo9Gjz6fJo8Wexp3Cnb6czqHOoNmt06POpMqqzaPVqtar163asNmx1q3ZsOS82rPXr9qx4Lfbsdiu2rDZruW44LbesuW947vetOC04rjftNepaXKBlIORgoiFhoiKhIY4iGKRkISMhYCHbIR5g3l/j4eOiZSGl5GUgJWFlIWUjJSOk46TkJaPmpGakVxPSluveLJ7nnPAirOBv4m8g8KLvaW3lKGIw5a1i8mXy5bKlcOSxZm9idKc1J7Vn9GdvoqcZL2GvIW/grt+wH6+hLh/uIO7griBtIG9h76EwInCi8OJwIm+kbOJuIm6jr+Pwo/AjcGKg2ecgah+p4Cxla2BroCugLeHuom2hrWJuYu1iLaJvpzOsMqnzajGoMql0q7cttev3rvlvdm05bv00+jE78etYLlqvHK/d8F6wXm9d793unO4brl0uXW6d6hvnmyEUIgxtGi1b7dxu3S0a7dwuG7Aecd9zIPEfsV9xXfKeMZ2hGCtjq6Sq5K3prefoo+akp+MoI6slqmWpZSrkq+StYvBoLeY2p/Zn+Ot16HboNWZ2qHUm9uizZbJlsuYwo+xiMOXwoy5gqN8jXqoep5zh2mZeJt8tpm4rKaJs5O7lq2HrIWxjKR/pIChebd7wY3Mp5iDqICrf6x7rXm4iJxwpHSgcax8wJDRo6R9cnOXepx3mnW5h4Fzp5yfnaOiqqqpnaefqaKroLCiq5+nnaqfqpytnbWova2rn7Ceup+8oLmiu6O7nsKiup/Bo9Gu0rO9o7qiv6W+o8KjwKW8obSguJ7Ao8Klo2DChsCFwIe/kbuHvozAjc6a2aLeqeOs3Knhrd6q26zhtNCk3LLOqc6qyqvKqs6qx6nEo8OhzKbLq72bzqnAn8CewprClMqf37LmsuGt2rLjtN+y3rLasNSv2bHar+S55b3kvNqz2LLetdey2bXasdqu4LPdsea58cTtx9Wls2y3cbdyt3m2d7V6sH20graCuX+3friHtX23gLaDtoO5hbuIuoeehKiKrYuqgaWBpYGjgZZ7noGshZ59p3qohqSGo4OefJ9+doWCgW9evGXIdcmCqm7IgcuGzYbVkNeR2pG8fbV4tXu2e7l+uHu7e7t9uHq2eKZnx6HRqtS0z6rVsdqy27TbtsSst6a/o9ar2Kvcrd+416jYrNSrwaBVMZl4mXeaeJVykXCPaJhunXSec5h0nW+adJZ0jGuHaohtiGyLa4VrgmqTaZ5pqHGteqZ1glCYbZpvnHCZcJ10onmgeKN6qH2nfK1+q3moe6iDpnyff55+oYGggaKDoYKlhauJrIW4irSRs4yxibONtZC0jrKJhZ58t42sh7J0snC1lLl5tH+zir90to23oMehtKq7mbadu5i9osCMuYi2g7uDtHq2fsJuqnZPj36VcqJ5nnqTcpR5l3GOd49yj4SReaFvqoengKyGrIK4jLeJto69k76UtI25lbqPyJvIm8udsYReMX1VkVmPZpZgl2WOZJ1mk2SKZopmqXWYcaFzqn6whrSHtYi6ib+Nwoy9jMSTzZzKlMiXyaDJoMydxZoqA25Zd2SBbIt3lIF7c35zd2xoZW1ja2V2cH1thHWMeZSIhnKTfZeAlHuUdqeJqpKmjamQrpOji6eMpo+njq6ZsJq1nLqfv6a4nLmcv6TAn72hx6bCnr2fupu7m8Sjx6TGor2gxqbGpMWizK3FpM6qwp/Docemw6i+oMmqw6TBosalzq/Fo8imv6PGp8SmvqCqlbywwrXBsLmrwLLDusC8vrTCwL61wr3Dwbe6vby5uMK7v7bCtcXDvMO0qbyywrvGwMS0wbe+r7quuam5sb+2ysu7ubuvwbnNxcjGxr/GuMK7wLa+ub/FubS8tr++w8fHysfEx8PFu8C5wrS/tpF6W0GAcndvfXGMeIF7ioJ7fIuAiYKOhI+IjH+Lg4+EjI2PjpuMnI6ikqSToo2YgpqLlnyhgp59q4+kkpmVlpWblpiRko6PioyOeXqFfZKGn5KkoKShn5Vzd2aKaoVGgEF9P3c8fmp/e3+Wk52Xo5ujl6KUo46hiJyEnoqdhpuHnIeijqSMo4yfg4d6j355eZZ+ln2Qf497jX14enx3h32HeId6hHKEbYRqhXF8aGNTeqSdrJ+so6umraSxpLGosKaopa2mr6mwq7GssrG3sbGytbO0sK+5tbKus7GysLO0vLG5sbWvsa2zr7OysrG1sLKstK+0sLGvr6y0q7GovJrTs9G00bDNrM6ozabeuNipxp7GmcKevZrBm7KVqJKPfZSEkYOJf5GJk4iSh5KHkoiShJKFkYOQgpOFkYSQfpKEkX+SgZF8kH2RfZF7jYCOfY5+joCNeI1+jnyQfo99kX+Qe5N9k36NfpCEloGQd394fHWEdXdvbnECJM6z1rvVuNi42rraut2/38LYt9q92Lbeu9251rbRsNO1xqy/o7ynyLHHqNO2y6zMsMmsza/Krta40rfRtdK01rjIqM+yzK3Nsr6c0LravNy63rrcvt683L/TruG54Lvev9+8377bvNm72brYt9m6z7zHqc21yrXQuMu3zbrJuMe7w7m0tcC8zb67q8m4zLjRutG91L6WkJ+VppaqmaiYqp+nkLOauJ+6oLukvaC/or2ivaa9or6jwq25nr2kwqTIqciqyabKp8ipy6zKp8mpzLDFoMqnyqnMq8uqzKmaY8aRx47UkduV1pnBjMGLxZDHl8mdzqPQmdGby5HIksWlyqTEjLyPvY+8h3aRlYSwkbmNxZHHkceUypLTodKZ0Ji/lb+Xv5S/lb+Sv5XCl8KXxJvNqcuerX98T4Zdg16BZIBhfV+BX31hfl58ZYFhiWGGYIlfi2J9XaFqsni2f7uCuYbOm9Ohvom+hsONv4i8hMCIxozBi72HnV/Tx9LI0cfNwtHF5djIv9DIysLPx9LI1crSx9jM1svHuYVWo3GTaJNnmXeUdZhxlGuXcJdrl22PZZhpmG6Wa5txoX6ge5Rsk2qWbJ1znHOLfZeHk4iNiZGFmI6ajJ2NmI6dj5+Un5CdkZyPnI+gkaKPopijk6WZpJakkaWUqJWnlaKUo5KhlaOUopSil6aaqJeqmaiVqpOql6qUq5Wtlq6VsJutm6ycrJiumq+ZrJeskqqPrI+pj6uRrpWslauYq5SrlL3Cv8O+xtLT0dHMzczP0M7TzdHO1drT09DTztHQ0s7S0dLOz8/P2tDW0NPP2NzW09TTz8/T0dfT09PV0tTR1NDTzdXR3+Tc1tvX1dPX1dbU1tTX0dzW2dTU0tXS4+zf39/d3d3h39zc3920qpGop6yvr7GutLC1tLW0uLS2rbWxtLO0tbS0uLa9ub21vbe9uLqyv7e6sLqzuLK6tsK0wbXCtL6zvba+uL63wLa+scC0pZiAbbKatJa0lKqHxZjhtuO3zaDDncGcw53Encehx6PFosKcxqDVste2uJW3j7iSx5/JpcijyqLCm8Obxp3Ztdu1tZa0ksGXxJvIn8eix5/Emseex6DUrdauupC5kpVudWWMgo2JkIuTiJeMn5GfjqGSnYGRfpJ9jX6Qd6KInYaPiIeAi4GRfJWFmYeWfZBzioigmqWmp6KonqeioqKqqKyqqqiinKCdmaOVpZSlnqKlo6WfpKOqpa+usq6qoKafqqSroquio6KdoZ6dn5+lorGptbGqn6qeq6CtpqufVj9hX19jYV9eZHNpZmdnaWZ4ZnZnc3BwcXFzbXFrcWp0ZXlreGZpZm50am9qamptamtrb2toa2iLcpqImYOWe5V4lXqXeZZ+lYGeiJuHnYiihqqVqpWehp19n4mghqCLp5CjjaKIoo2fiCpEjnKBdpRrj3OYgqCAk3+jhJt9oICsmaaKn3qTdqB4oXylfp57qIqYbpZulmacgJJ2kXCLaJB9oZClkaaTopCkk6qcsZ+knKqbtaSwnbGfsaC5qLaox7DFs8OwwquHXKyBsYOyhLOHtIm2jbyTvJm6kbSQuJW4lraTt5O7lcCZwZrCnMWkxqfDocGewqDEoruYpG+rfat9qoGpgqqCrIW5jb6VupXAkrWSr5GwkLCJpnyGTaRtqHGncqlyr3mueax3sHqud7B5tX+0fbiDtoG8ho9TZXiMeIh6h3qJeox/jIGOgpGElYKSgZCBkIWQhJSCZVNaWnh6i3xibllocW5ddHl9cIBxiHWIbn+IfH+AjXx6f4mGi32OgZF/kIGTgpSCiYJ/eXt9hXlseH11fn9mgZKGm4WrgbmWspG5k8Oiy6DCnMafxqLIo82pyqLAncieyaHHody51q/Ops6n0qrPqtCszqnXs82q063Rsd291bXPrcijgYeHiIKPg46Qk5CUlJWWk5aTmI+bmZuYm42ckJuRnIuZj5qVmpKUkJSOk42XkpmVlJCbjKyQrY+wjYNjw5u2mbuYsI6okrGXrJSsjJ+Io42EjYyOmZSWipeQloqajZeQl4qUhpKBmYWTgYmCSTmAZ0Veel6FZnppfmSFaYBndmyGbYdqjmyedJVxnG6icJxwlm2FZF80iISOlIiUhJOEh4WNhZOQlpWZi5WNkn6KbYyTlJmUjpOTkJSSm5SfnaCfnp2Mk46SlJSUmJWUkZWNjoqRlZWpooF1nXuxkLGQtZS4l7+eu5q0j7mUyKfMqbuatpXDo8Gfw6LEosupy6bFos+r2bTYtM+syKPJpcunzqqheoV1nY+fk6STnY+ejpeLm4iXip2MoI2ei6COoo+olKSTopGhj6GKoYqYi3KGoI2biZ6NnY2jknhdl3LMp9CmwaLAnsWjz6zNsM2v0LLIq8anx6XDpMWjwZuOP7yIwJG+iKl9qX2tgsKTyaCoe6V7pn2pe6aEtImkeqJ4qnyofLGJvZmRcZ93oXucdqh1VziVc7+QxqDLoriPsIe2iLV/tYG+gbJ9tYa2hbF5xYTIjrKBs32xirCDsn+UTZRgnHukgaV2p3qoeqx7q3ytgbGCs4S3ibODuIO1graDvYy4hraIt4i6iX5DkXmkkaqapo2tlK+Pr5KqlKuRqo6ok6qSrpWxnraltJm6n6+WtZi1l7GXg1q+h8OLxIzDjsKRzJbOl9Ca0pvQmNSb1p/Wndee2JrXmcJ+wMPR1dHT1NnU29ri2t7P19LU0dbg3vLr+ufRztLP0tPW1d7ds6iDbKKKqZKLeJF8jXWOdZN4oYOchKOHq4yrjredp5GSeA==";

  /* ---------- words on the chart ---------- */
  const CHANNELS = ["Google Search", "Shopping + PMax", "Meta"];
  const CAPTIONS = en
    ? ["Monthly ad spend and net sales", "Net sales from the next ad dollar, by regression", "Net sales around a cut", "Measured again, median shop", "Share of the gain, shop by shop", "Extra net sales a week, three ways to split", "What a longer test buys"]
    : ["Chi quảng cáo và doanh thu thuần theo tháng", "Doanh thu thuần từ 1 USD tiếp theo, theo hồi quy", "Doanh thu thuần quanh lần cắt kênh", "Sau khi đo lại, cửa hàng trung vị", "Phần lợi ích của từng cửa hàng", "Doanh thu thuần thêm mỗi tuần, ba cách chia", "Thử lâu hơn thì được gì"];
  const RULE_NAMES = en
    ? [["Shop by shop", "73 shops change"], ["Even out Meta and Shopping", "59 shops change, 35 sell less"], ["Move Meta to Shopping", "59 shops change, 40 sell less"]]
    : [["Theo từng cửa hàng", "73 cửa hàng đổi"], ["Cân bằng Meta và Shopping", "59 cửa hàng đổi, 35 bán ít hơn"], ["Chuyển Meta sang Shopping", "59 cửa hàng đổi, 40 bán ít hơn"]];
  const BELOW = en ? ["67% of spend<br>below break-even", "41% of spend<br>below break-even", "75% of spend<br>below break-even"] : ["67% tiền chi<br>chưa hòa vốn", "41% tiền chi<br>chưa hòa vốn", "75% tiền chi<br>chưa hòa vốn"];

  const comma = s => en ? s : s.replace(".", ",");
  const share = v => comma((v * 100).toFixed(1)) + "%";
  const signed = v => (v > 0 ? "+" : v < 0 ? "−" : "") + share(Math.abs(v));
  const dollar = v => en ? "$" + v.toFixed(2) : comma(v.toFixed(2)) + " USD";
  const money = (v, sign) => {
    const n = Math.abs(Math.round(v)).toLocaleString(en ? "en-US" : "vi-VN"), s = v < 0 ? "−" : sign ? "+" : "";
    return en ? `${s}$${n}` : `${s}${n} USD`;
  };

  /* ---------- parts of the picture ---------- */
  const make = (cls, tag = "div") => { const e = document.createElement(tag); e.className = cls; plot.append(e); return e; };
  const canvas = make("dots", "canvas");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "over"); svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none");
  const lines = [0, 1].map(() => { const l = document.createElementNS("http://www.w3.org/2000/svg", "polyline"); svg.append(l); return l; });
  plot.append(svg);
  const marks = Array.from({ length: 80 }, () => make("mk")), labels = Array.from({ length: 18 }, () => make("lb"));
  const rule = make("rule"), tip = make("ptip");

  let C;
  const readColours = () => {
    const v = name => getComputedStyle(root).getPropertyValue(name).trim();
    C = { ink: v("--ink"), reg: v("--reg"), dots: v("--pt"), ok: v("--ok"), ok2: v("--ok2"), okDim: v("--okdim"), okBand: v("--okband"), okLine: v("--okline"), okMid: v("--okmid"), err: v("--err"), err2: v("--err2"), onErr: v("--onerr"), n1: v("--n1"), n3: v("--n3"), n4: v("--n4"), n6: v("--n6") };
  };
  readColours();

  const pxToPct = px => px / (plot.clientHeight || 300) * 100;
  function mark(i, l, t, w, h, colour, more = {}) {
    const s = marks[i].style;
    s.left = l + "%"; s.top = t + "%"; s.width = w + "%"; s.height = h + "%"; s.opacity = 1; s.backgroundColor = colour;
    s.borderRadius = more.round ? "50%" : "0"; s.borderColor = more.outline || "transparent"; s.borderStyle = more.outline ? "dashed" : "solid";
  }
  function hideMarks(from, l, t) { for (let i = from; i < marks.length; i++) { const s = marks[i].style; s.left = l + "%"; s.top = t + "%"; s.width = s.height = "0"; s.opacity = 0; } }
  function label(i, html, x, y, cls = "", colour = "") {
    const e = labels[i]; e.innerHTML = html; e.className = "lb " + cls; e.style.cssText = `left:${x}%;top:${y}%;opacity:1;color:${colour}`;
    return e;
  }
  const toLeft = e => { e.style.transform = "translate(-100%,0)"; };
  function line(i, points) {
    lines[i].classList.toggle("on", !!points);
    if (points) lines[i].setAttribute("points", points.map(p => p.map(v => v.toFixed(2)).join()).join(" "));
  }

  /* ---------- the dots of step 1 ---------- */
  const spots = (() => {
    const b = atob(MONTHS), n = b.length / 2, xy = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { xy[2 * i] = 12 + b.charCodeAt(2 * i) / 255 * 80; xy[2 * i + 1] = 86 - b.charCodeAt(2 * i + 1) / 255 * 54; }
    return xy;
  })();
  const COUNT = spots.length / 2, now = new Float32Array(COUNT * 3), from = new Float32Array(COUNT * 3), to = new Float32Array(COUNT * 3), delay = new Float32Array(COUNT);
  let seed = 11; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < COUNT; i++) { const a = random() * Math.PI * 2, r = 30 + random() * 40; now[3 * i] = 50 + Math.cos(a) * r; now[3 * i + 1] = 50 + Math.sin(a) * r * .9; delay[i] = random(); }
  let frame = 0, dotState = -1, wanted = -1, seen = false;
  function paintDots() {
    const c = canvas.getContext("2d"), W = canvas.width, H = canvas.height; if (!W) return;
    const size = Math.max(2, W / 360); c.clearRect(0, 0, W, H); c.fillStyle = C.dots;
    for (let i = 0; i < COUNT; i++) { const a = now[3 * i + 2]; if (a < .01) continue; c.globalAlpha = a; c.fillRect(now[3 * i] / 100 * W - size / 2, now[3 * i + 1] / 100 * H - size / 2, size, size); }
    c.globalAlpha = 1;
  }
  function moveDots(ms, spread, then) {
    from.set(now); cancelAnimationFrame(frame); const start = performance.now();
    if (still.matches) ms = spread = 0;
    const step = time => {
      let done = true;
      for (let i = 0; i < COUNT; i++) {
        let t = ms ? Math.min(1, Math.max(0, (time - start - delay[i] * spread) / ms)) : 1; if (t < 1) done = false;
        const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        for (let k = 0; k < 3; k++) now[3 * i + k] = from[3 * i + k] + (to[3 * i + k] - from[3 * i + k]) * (k === 2 ? Math.min(1, t * 1.5) : e);
      }
      paintDots(); if (!done) frame = requestAnimationFrame(step); else if (then) then();
    };
    frame = requestAnimationFrame(step);
  }
  const fade = () => { to.set(now); for (let i = 0; i < COUNT; i++) to[3 * i + 2] = 0; };
  function dots(state) { // 0: scatter, 1: fall into the three bars, 2: gone
    if (!seen) { wanted = state; return; }
    if (state === dotState) return;
    dotState = state;
    if (state === 0) { for (let i = 0; i < COUNT; i++) { to[3 * i] = spots[2 * i]; to[3 * i + 1] = spots[2 * i + 1]; to[3 * i + 2] = .55; } moveDots(1300, 650); return; }
    if (state === 1) {
      const all = REGRESSION.reduce((a, b) => a + b);
      for (let i = 0; i < COUNT; i++) {
        const f = (i + .5) / COUNT * all, k = f < REGRESSION[0] ? 0 : f < REGRESSION[0] + REGRESSION[1] ? 1 : 2;
        to[3 * i] = AT[k] - WIDE / 2 + i * .6180339 % 1 * WIDE; to[3 * i + 1] = BASE - (i * .7548777 + delay[i] * .3) % 1 * REGRESSION[k] / 7 * TALL; to[3 * i + 2] = .9;
      }
      moveDots(1000, 350, () => { if (dotState === 1) { fade(); moveDots(450, 0); } }); return;
    }
    fade(); moveDots(400, 0);
  }
  new IntersectionObserver((list, o) => { if (list.some(e => e.isIntersecting)) { o.disconnect(); seen = true; dots(wanted); } }, { threshold: .3 }).observe(plot);

  /* ---------- details on hover or tap ---------- */
  let zones = [], active = -1;
  function point(i, x, y, box) {
    if (i !== active) { marks.forEach(m => m.classList.remove("hl")); if (i >= 0) zones[i].marks.forEach(k => marks[k].classList.add("hl")); plot.classList.toggle("hov", i >= 0); active = i; }
    if (i < 0) { tip.classList.remove("on"); return; }
    tip.innerHTML = zones[i].html; tip.style.left = Math.max(116, Math.min(box.width - 116, x)) + "px"; tip.style.top = y + "px"; tip.classList.toggle("dn", y < 90); tip.classList.add("on");
  }
  const at = e => { const b = plot.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100; point(zones.findIndex(z => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1), e.clientX - b.left, e.clientY - b.top, b); };
  plot.addEventListener("pointermove", at); plot.addEventListener("pointerdown", at); plot.addEventListener("pointerleave", () => point(-1));
  const zone = (x0, x1, y0, y1, list, html) => zones.push({ x0, x1, y0, y1, marks: list, html });

  /* ---------- the seven pictures ---------- */
  const AT = [22, 50, 78], WIDE = 18, BASE = 84, TALL = 62, small = () => plot.clientWidth < 520;
  const bars = (values, fill, first = 0) => values.forEach((v, i) => mark(first + i, AT[i] - WIDE / 2, BASE - v / 7 * TALL, WIDE, v / 7 * TALL, fill));

  const PICTURES = [
    function months() {
      const x = v => 12 + (v + .1) / 6.4 * 80, y = v => 86 - (v - 1.8) / 5.9 * 54, second = Math.max(14.5, 4 + pxToPct(29));
      hideMarks(0, 50, 60);
      label(0, say("2.708 tháng", "2,708 months"), 12, 4, "big l");
      label(1, say("bán hàng có chạy quảng cáo, mỗi chấm<br>là một tháng của một cửa hàng", "of sales with ads running, each dot<br>is one month of one shop"), 12, second, "l");
      [[2, "100"], [4, say("10.000", "10,000")], [6, say("1 triệu", "1M")]].forEach(([v, s], i) => label(2 + i, s, x(v), small() ? 86.5 : 88, "cap"));
      [[4, say("10.000", "10,000")], [6, say("1 triệu", "1M")]].forEach(([v, s], i) => label(5 + i, s, 1, y(v) - 1.6, "cap l"));
      toLeft(label(7, say("Chi quảng cáo mỗi tháng (USD, thang log)", "Monthly ad spend (USD, log scale)"), 92, 93, "cap"));
      label(8, say("Doanh thu thuần mỗi tháng", "Monthly net sales"), 12, Math.max(26, second + pxToPct(36)), "cap l");
    },
    function regression() {
      bars(REGRESSION, C.reg); hideMarks(3, AT[0], BASE);
      REGRESSION.forEach((v, i) => {
        label(i, dollar(v), AT[i], BASE - v / 7 * TALL - 7, "v"); label(3 + i, small() ? CHANNELS[i].replace("Google ", "").replace(" + PMax", "") : CHANNELS[i], AT[i], BASE + 2.5);
        zone(AT[i] - 13, AT[i] + 13, 14, 94, [i], `<b>${CHANNELS[i]}</b><br>${say(`${dollar(v)} doanh thu thuần cho 1 USD tiếp theo, theo hồi quy`, `${dollar(v)} net sales for the next dollar, by regression`)}`);
      });
    },
    function cuts() {
      const x = k => 12 + (k + 8) / 15 * 76, y = v => 30 + (.08 - v) / .34 * 52, band = 3.2, dot = 1.7, top = Math.max(25, 15.5 + pxToPct(40));
      STUDY.forEach(([week, change, low, high], k) => {
        mark(k, x(week) - band / 2, y(high), band, y(low) - y(high), C.okBand);
        mark(16 + k, x(week) - dot / 2, y(change) - dot * 2 / 3, dot, dot * 4 / 3, week < 0 ? C.n6 : C.ok2, { round: true });
        const name = week < 0 ? say(`${-week} tuần trước khi cắt`, `${-week} week${week < -1 ? "s" : ""} before the cut`) : say(`Tuần thứ ${week + 1} sau khi cắt`, `Week ${week + 1} after the cut`);
        zone(x(week) - 2.6, x(week) + 2.6, 20, 90, [k, 16 + k], `<b>${name}</b><br>${signed(change)}, 95%: ${signed(low)} ${say("đến", "to")} ${signed(high)}`);
      });
      mark(32, 12, y(0), 76, .25, C.n4); mark(33, 12, y(-.2), 76, .2, C.n1); mark(34, x(-.5) - .1, top, .2, 83 - top, C.n6);
      hideMarks(35, 50, y(0)); line(0, STUDY.map(s => [x(s[0]), y(s[1])]));
      label(0, "−17%", 12, 5, "big l", C.ok2);
      label(1, say("doanh thu thuần sau khi cắt một kênh,<br>so với các cửa hàng khác cùng tuần", "net sales after a channel is cut,<br>against other shops in the same weeks"), 12, 15.5, "l");
      label(2, say("Dải: tin cậy 95%. Lần bật lại đã đảo dấu.", "Band: 95% interval. Returns: sign flipped."), 12, 91.5, "cap l");
      label(3, "0%", 4, y(0) - 1.8, "cap l"); label(4, "−20%", 2, y(-.2) - 1.8, "cap l");
      label(5, say("−8 tuần", "−8 weeks"), 12, 85, "cap l"); label(6, say("cắt kênh", "cut"), 50, 85, "cap"); toLeft(label(7, say("+8 tuần", "+8 weeks"), 88, 85, "cap"));
    },
    function measured() {
      bars(MEASURED, C.err);
      REGRESSION.forEach((v, i) => mark(3 + i, AT[i] - WIDE / 2, BASE - v / 7 * TALL, WIDE, v / 7 * TALL, "transparent", { outline: C.n4 }));
      hideMarks(6, 50, BASE);
      rule.style.top = BASE - BREAK_EVEN / 7 * TALL + "%"; rule.style.opacity = 1;
      MEASURED.forEach((v, i) => {
        label(i, small() ? dollar(v).replace(" USD", "") : dollar(v), AT[i], BASE - v / 7 * TALL + 2, "v", C.onErr);
        label(3 + i, small() ? CHANNELS[i].replace("Google ", "").replace(" + PMax", "") : CHANNELS[i], AT[i], BASE + 2.5);
        if (!small()) label(6 + i, BELOW[i], AT[i], BASE + 7.5, "cap");
        zone(AT[i] - 13, AT[i] + 13, 14, 94, [i, 3 + i], `<b>${CHANNELS[i]}</b><br>${say(`Đo lại ${dollar(v)}, hồi quy ${dollar(REGRESSION[i])}`, `Measured ${dollar(v)}, regression ${dollar(REGRESSION[i])}`)}`);
      });
      label(9, `<i class="dsh"></i>${say("Hòa vốn 2,50 USD (biên lãi 40%)", "Break-even $2.50 (40% margin)")}`, 6, 8 + pxToPct(21), "cap l", C.err2);
      label(10, say("Khung nét đứt: con số của hồi quy", "Dashed outline: the regression's number"), 6, 8, "cap l");
    },
    function shops() {
      const n = SHARE.length, left = 10, span = 78, step = span / n, base = 76, high = 46, points = [[left, base]]; let sum = 0;
      SHARE.forEach((v, k) => {
        const h = Math.max(v / 100 * high, .35); sum += v;
        mark(k, left + k * step + step * .14, base - h, step * .72, h, k < 11 ? C.ok2 : C.okDim); points.push([left + (k + .5) * step, base - Math.min(sum, 100) / 100 * high]);
        zone(left + k * step, left + (k + 1) * step, 24, base + 4, [k], `<b>${say("Cửa hàng số", "Shop number")} ${k + 1}</b><br>${share(v / 100)} ${say("lợi ích, cộng dồn", "of the gain, running total")} ${share(Math.min(sum, 100) / 100)}`);
      });
      mark(n, left, base - .8 * high, span, .2, C.n4); mark(n + 1, left + 11 * step - .08, base - high - 2, .16, high + 2, C.okLine); mark(n + 2, left, base, span, .25, C.n4);
      hideMarks(n + 3, 50, base); line(1, points);
      label(0, say("11 trong 73", "11 of 73"), 10, 6, "big l"); label(1, say("cửa hàng mang 80% phần tăng thêm", "shops bring 80% of the extra sales"), 10, 17.5, "l");
      label(2, "80%", 89, base - .8 * high - 1.8, "cap l"); label(3, "100%", 89, base - high - 1.8, "cap l");
      toLeft(label(4, say("lợi ích cộng dồn", "running total"), 86, base - high - (plot.clientHeight < 280 ? pxToPct(19) : 8), "cap l"));
      label(5, "● " + say("11 cửa hàng đầu", "top 11 shops"), 10, 79.5, "l", C.ok2); label(6, "● " + say("62 cửa hàng còn lại", "the other 62"), 10, 85.5, "l", C.okMid); label(7, say("17 cửa hàng giữ nguyên ngân sách", "17 shops keep their budget"), 10, 91.5, "l", C.n6);
    },
    function rules() {
      const x = v => 8 + (v + 140000) / 240000 * 84, rows = [36, 58, 80], thick = 4.4, fill = [C.ok, C.n3, C.err], ink = [C.ok2, "", C.err2];
      RULES.forEach(([gain, low, high], i) => {
        const y = rows[i], a = x(Math.min(0, gain)), b = x(Math.max(0, gain));
        mark(i, a, y - thick / 2, b - a, thick, fill[i]); mark(3 + i, x(low), y - .15, x(high) - x(low), .3, C.ink);
        mark(6 + 2 * i, x(low) - .08, y - 1.6, .16, 3.2, C.ink); mark(7 + 2 * i, x(high) - .08, y - 1.6, .16, 3.2, C.ink);
        label(3 * i, RULE_NAMES[i][0], 8, y - 14, "l nm"); label(3 * i + 2, small() ? RULE_NAMES[i][1].split(", ").pop() : RULE_NAMES[i][1], 8, y - 8.6, "l sm"); toLeft(label(3 * i + 1, money(gain, true), 92, y - 15, "v", ink[i]));
        zone(0, 100, y - 16, y + 5, [i, 3 + i, 6 + 2 * i, 7 + 2 * i], `<b>${RULE_NAMES[i][0]}</b><br>${money(gain, true)} ${say("mỗi tuần", "a week")}<br>95%: ${money(low, true)} ${say("đến", "to")} ${money(high, true)}`);
      });
      mark(12, x(0) - .1, 24, .2, 63, C.n6); hideMarks(13, x(0), 58);
      label(9, "0", x(0), 88, "cap"); label(10, say("Vạch: khoảng tin cậy 95%", "Whiskers: 95% interval"), 8, 92.3, "cap l");
    },
    function test() {
      const xs = [20, 40, 60, 80], y = v => 40 - (v - 85) / 15 * 24, base = 82, high = 26, most = TESTS[3][2], dot = 2.2;
      TESTS.forEach(([weeks, chance, risk], i) => {
        const on = i === 1, h = risk / most * high, name = say(`${weeks} tuần`, `${weeks} weeks`);
        mark(i, xs[i] - dot / 2, y(chance) - dot * 2 / 3, dot, dot * 4 / 3, on ? C.ok2 : C.n6, { round: true }); mark(4 + i, xs[i] - 5.5, base - h, 11, h, on ? C.ok : C.n3);
        label(i, Math.round(chance) + "%", xs[i], y(chance) - 8, "v", on ? C.ok2 : ""); label(4 + i, small() ? Math.round(risk / 1000) + "k" : money(Math.round(risk / 1000) * 1000), xs[i], base - h - Math.max(4.6, pxToPct(20)), "", on ? C.ok2 : "");
        label(8 + i, name, xs[i], base + 2.2, "", on ? C.ink : "");
        zone(xs[i] - 9, xs[i] + 9, 12, 92, [i, 4 + i], `<b>${name}</b><br>${comma(chance.toFixed(1))}% ${say("khả năng thấy mức giảm 30%", "chance to see a 30% drop")}<br>${say("Doanh thu có thể mất", "Sales at risk")}: ${money(risk)}`);
      });
      mark(8, 8, base, 84, .25, C.n4); hideMarks(9, 50, base); line(0, TESTS.map((r, i) => [xs[i], y(r[1])]));
      label(12, say("Khả năng thấy mức giảm 30%", "Chance to see a 30% drop"), 6, 5, "cap l"); label(13, say("Doanh thu thuần có thể mất khi thử (USD)", "Net sales at risk during the test (USD)"), 6, 41.5, "cap l");
    }
  ];

  let current = -1;
  function show(i) {
    const before = current; current = i; point(-1); zones = [];
    labels.forEach(l => { l.style.opacity = 0; }); rule.style.opacity = 0; line(0); line(1);
    marks.forEach((m, k) => { m.style.transitionDelay = i === 1 && before === 0 && k < 3 && !still.matches ? "900ms" : i ? Math.min(k * 3, 400) + "ms" : "0ms"; });
    PICTURES[i]();
    document.getElementById("scStep").textContent = `${i + 1} / 7`; document.getElementById("scCap").textContent = CAPTIONS[i];
    dots(i > 1 ? 2 : i);
  }
  function size() {
    const b = plot.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(b.width * d); canvas.height = Math.round(b.height * d); paintDots();
  }
  const steps = [...document.querySelectorAll(".step")];
  const reading = new IntersectionObserver(list => list.forEach(e => {
    const i = steps.indexOf(e.target.parentNode); if (!e.isIntersecting || i === current) return;
    steps.forEach((s, k) => s.classList.toggle("on", k === i)); show(i);
  }), { rootMargin: "-45% 0px -45% 0px" });
  let width = 0;
  new ResizeObserver(() => { size(); if (plot.clientWidth !== width) { width = plot.clientWidth; if (current >= 0) show(current); } }).observe(plot);
  document.addEventListener("vv-theme", () => { readColours(); show(Math.max(current, 0)); paintDots(); });
  steps[0].classList.add("on"); size(); show(0); steps.forEach(s => reading.observe(s.firstElementChild));
})();
