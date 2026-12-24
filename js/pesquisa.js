/* AVI · Agente de pesquisa académica (fase 1, sem custo).
   Fontes: só trabalhos com autores das universidades escolhidas, através do OpenAlex (dados abertos, CC0).
   O agente pesquisa, escolhe, organiza em cabeça, tronco e membros e gera as referências.
   Não escreve o trabalho: o texto e as conclusões são do estudante. */
(function () {
'use strict';
var G = typeof window !== 'undefined' ? window : globalThis;
function en() { return G.KLG === 'en'; }
function L(p, e) { return en() ? e : p; }
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

/* ---------- Universidades (IDs OpenAlex confirmados na API) ---------- */
var UNIS = [
  { id: 'I63966007', n: 'MIT', on: 1 }, { id: 'I136199984', n: 'Harvard', on: 1 }, { id: 'I97018004', n: 'Stanford', on: 1 },
  { id: 'I40120149', n: 'Oxford', on: 1 }, { id: 'I241749', n: 'Cambridge', on: 1 }, { id: 'I32971472', n: 'Yale', on: 1 },
  { id: 'I20089843', n: 'Princeton' }, { id: 'I122411786', n: 'Caltech' }, { id: 'I95457486', n: 'UC Berkeley' }, { id: 'I78577930', n: 'Columbia' },
  { id: 'I40347166', n: 'Chicago' }, { id: 'I45129253', n: 'UCL' }, { id: 'I47508984', n: 'Imperial College' }, { id: 'I35440088', n: 'ETH Zürich' }
];
function uniById(id) { id = String(id || '').replace('https://openalex.org/', ''); for (var i = 0; i < UNIS.length; i++) if (UNIS[i].id === id) return UNIS[i]; return null; }

/* ---------- Funções puras (testadas em Node) ---------- */
function abstractText(inv) {
  if (!inv) return '';
  var w = [];
  Object.keys(inv).forEach(function (k) { inv[k].forEach(function (p) { w[p] = k; }); });
  return w.filter(function (x) { return x != null; }).join(' ').replace(/\s+([,.;:!?)])/g, '$1').replace(/\(\s+/g, '(').trim();
}
var PART = ['da', 'de', 'do', 'das', 'dos', 'van', 'von', 'der', 'den', 'del', 'della', 'di', 'du', 'le', 'la', 'bin', 'al', 'el', 'dos', 'e'];
var SUF = /^(jr\.?|sr\.?|ii|iii|iv)$/i;
function splitName(full) {
  var t = String(full || '').replace(/\s+/g, ' ').trim().split(' ');
  if (t.length === 1) return { last: t[0], given: '' };
  var suf = '';
  if (SUF.test(t[t.length - 1])) suf = t.pop();
  var i = t.length - 1;
  while (i > 1 && PART.indexOf(t[i - 1].toLowerCase()) > -1) i--;
  return { last: t.slice(i).join(' ') + (suf ? ' ' + suf : ''), given: t.slice(0, i).join(' ') };
}
function initials(given) {
  return given.split(' ').filter(Boolean).map(function (g) { return g.split('-').map(function (p) { return p.charAt(0).toUpperCase() + '.'; }).join('-'); }).join(' ');
}
function upperLast(n) { return n.last.toUpperCase(); }
function pages(b) { if (!b) return ''; var f = b.first_page, l = b.last_page; return f ? (l && l !== f ? f + '-' + l : f) : ''; }
function doiUrl(w) { return w.doi ? (w.doi.indexOf('http') === 0 ? w.doi : 'https://doi.org/' + w.doi) : ''; }
function venue(w) { return (w.primary_location && w.primary_location.source && w.primary_location.source.display_name) || ''; }
function authorsOf(w) { return (w.authorships || []).map(function (a) { return (a.author && a.author.display_name) || ''; }).filter(Boolean); }
function titleOf(w) { return String(w.display_name || w.title || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }

function apaAuthors(list) {
  var a = list.map(function (n) { var s = splitName(n); return s.last + (s.given ? ', ' + initials(s.given) : ''); });
  if (!a.length) return '';
  if (a.length === 1) return a[0];
  if (a.length <= 20) return a.slice(0, -1).join(', ') + ', & ' + a[a.length - 1];
  return a.slice(0, 19).join(', ') + ', . . . ' + a[a.length - 1];
}
function ref(w, norma, html) {
  var I = html ? function (s) { return '<i>' + esc(s) + '</i>'; } : function (s) { return s; };
  var B = html ? function (s) { return '<b>' + esc(s) + '</b>'; } : function (s) { return s; };
  var E = html ? esc : function (s) { return s; };
  var au = authorsOf(w), ti = titleOf(w), ve = venue(w), b = w.biblio || {}, pg = pages(b), y = w.publication_year || 's.d.', d = doiUrl(w);
  var url = d || (w.primary_location && w.primary_location.landing_page_url) || '';
  if (norma === 'apa') {
    var s = E(apaAuthors(au)) + ' (' + y + '). ' + E(ti.replace(/[.]$/, '')) + '.';
    if (ve) s += ' ' + I(ve) + (b.volume ? ', ' + I(b.volume) : '') + (b.issue ? '(' + E(b.issue) + ')' : '') + (pg ? ', ' + E(pg) : '') + '.';
    return s + (url ? ' ' + E(url) : '');
  }
  var NA = au.map(function (n) { var p = splitName(n); return upperLast(p) + (p.given ? ', ' + p.given : ''); });
  if (norma === 'abnt') {
    var A = NA.length > 3 ? NA[0] + ' et al' : NA.join('; ');
    var t = E(A) + (A ? '. ' : '') + E(ti.replace(/[.]$/, '')) + '.';
    if (ve) t += ' ' + B(ve) + (b.volume ? ', v. ' + E(b.volume) : '') + (b.issue ? ', n. ' + E(b.issue) : '') + (pg ? ', p. ' + E(pg) : '') + ', ' + y + '.';
    else t += ' ' + y + '.';
    return t + (d ? ' DOI: ' + E(d) + '.' : url ? ' ' + L('Disponível em', 'Available at') + ': ' + E(url) + '.' : '');
  }
  // NP 405-1
  var N = NA.length > 3 ? NA[0] + ' [et al.]' : NA.join(' ; ');
  var u = E(N) + (N ? ' — ' : '') + E(ti.replace(/[.]$/, '')) + '.';
  if (ve) u += ' ' + I(ve) + '.' + (b.volume ? ' Vol. ' + E(b.volume) + ',' : '') + (b.issue ? ' n.º ' + E(b.issue) : '') + ' (' + y + ')' + (pg ? ', p. ' + E(pg) : '') + '.';
  else u += ' ' + y + '.';
  return u + (d ? ' DOI: ' + E(d) : url ? ' ' + E(url) : '');
}
function cite(w, norma) {
  var au = authorsOf(w), y = w.publication_year || 's.d.';
  if (!au.length) return '(' + titleOf(w).split(' ').slice(0, 3).join(' ') + '…, ' + y + ')';
  var l = au.map(function (n) { var s = splitName(n).last; return norma === 'apa' ? s : s.toUpperCase(); });
  var x = l.length === 1 ? l[0] : l.length === 2 ? l[0] + (norma === 'apa' ? ' & ' : norma === 'abnt' ? '; ' : ' e ') + l[1] : l[0] + ' et al.';
  return '(' + x + ', ' + y + ')';
}
function firstLast(w) { var a = authorsOf(w); return a.length ? splitName(a[0]).last.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : titleOf(w).toLowerCase(); }

/* Junta, limpa e pontua os resultados do OpenAlex. */
function triage(raw, opts) {
  var now = opts.year || new Date().getFullYear(), seen = {}, out = [];
  raw.forEach(function (w, i) {
    var t = titleOf(w); if (!t) return;
    var k = (w.doi || '').toLowerCase() || t.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 80);
    if (seen[k]) return; seen[k] = 1;
    var ab = abstractText(w.abstract_inverted_index);
    if (opts.needAbstract !== false && ab.split(' ').length < 25) return;
    var age = Math.max(1, now - (w.publication_year || now) + 1);
    out.push({ w: w, ab: ab, rank: i, cpy: (w.cited_by_count || 0) / age });
  });
  var n = out.length || 1, maxc = Math.max.apply(null, out.map(function (x) { return Math.log(1 + x.cpy); }).concat([1]));
  out.forEach(function (x) {
    var rel = 1 - x.rank / n, cit = Math.log(1 + x.cpy) / maxc;
    x.score = 0.55 * rel + 0.45 * cit + (x.w.type === 'review' ? 0.08 : 0);
  });
  out.sort(function (a, b) { return b.score - a.score; });
  return out;
}
/* Distribui as fontes por Cabeça (contexto), Tronco (subtemas) e Membros (estado atual). */
function organize(items, opts) {
  var now = opts.year || new Date().getFullYear(), N = items.length, used = {};
  var nh = Math.max(2, Math.round(N * 0.2)), nm = Math.max(2, Math.round(N * 0.2));
  function id(x) { return x.w.id; }
  var head = items.filter(function (x) { return x.w.type === 'review'; }).slice(0, nh);
  head.forEach(function (x) { used[id(x)] = 1; });
  items.filter(function (x) { return !used[id(x)] && now - (x.w.publication_year || now) >= 4; })
    .sort(function (a, b) { return (b.w.cited_by_count || 0) - (a.w.cited_by_count || 0); })
    .slice(0, Math.max(0, nh - head.length)).forEach(function (x) { head.push(x); used[id(x)] = 1; });
  var limbs = items.filter(function (x) { return !used[id(x)] && now - (x.w.publication_year || 0) <= 2; }).slice(0, nm);
  limbs.forEach(function (x) { used[id(x)] = 1; });
  var rest = items.filter(function (x) { return !used[id(x)]; });
  function key(x, lvl) { var p = x.w.primary_topic; if (!p) return ''; return lvl === 'topic' ? p.display_name : p.subfield && p.subfield.display_name; }
  function groupBy(lvl) {
    var g = {}; rest.forEach(function (x) { var k = key(x, lvl) || L('Outros contributos', 'Other contributions'); (g[k] = g[k] || []).push(x); });
    return Object.keys(g).map(function (k) { return { t: k, s: g[k] }; }).sort(function (a, b) { return b.s.length - a.s.length; });
  }
  function loose(gs) { var big = gs.filter(function (g) { return g.s.length >= 2; }).slice(0, 4); return { big: big, n: rest.length - big.reduce(function (a, g) { return a + g.s.length; }, 0) }; }
  var gt = groupBy('topic'), gf = groupBy('subfield'), lt = loose(gt), lf = loose(gf);
  var gs = (lt.big.length >= 2 && lt.n <= lf.n) || lf.big.length < 2 && lt.big.length >= lf.big.length ? gt : gf;
  var big = (gs === gt ? lt : lf).big, small = [];
  gs.forEach(function (g) { if (big.indexOf(g) < 0) small = small.concat(g.s); });
  if (small.length) { if (big.length) big.push({ t: L('Outros contributos', 'Other contributions'), s: small, other: 1 }); else big = [{ t: L('Contributos', 'Contributions'), s: small }]; }
  return { head: head, body: big, limbs: limbs };
}
function buildQuery(terms, op) {
  return terms.map(function (t) { t = t.trim().replace(/"/g, ''); return /\s/.test(t) ? '"' + t + '"' : t; }).filter(Boolean).join(op === 'or' ? ' OR ' : ' AND ');
}
function apiUrl(o) {
  var f = ['authorships.institutions.lineage:' + o.unis.join('|'), 'publication_year:' + o.from + '-' + o.to, 'type:article|review|book-chapter', 'has_abstract:true'];
  if (o.oa) f.push('is_oa:true');
  var sel = 'id,doi,display_name,publication_year,cited_by_count,type,authorships,primary_location,open_access,best_oa_location,abstract_inverted_index,primary_topic,biblio';
  return 'https://api.openalex.org/works?search=' + encodeURIComponent(o.q) + '&filter=' + encodeURIComponent(f.join(',')) + '&per-page=' + o.per + '&select=' + sel + (o.key ? '&api_key=' + encodeURIComponent(o.key) : '');
}

/* ---------- Estado e interface ---------- */
var KEY = 'avi:pq:v1', SEC = null, built = '', bound = false;
var S = load();
function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function cfg() { return S.cfg || (S.cfg = { tema: '', termos: '', unis: UNIS.filter(function (u) { return u.on; }).map(function (u) { return u.id; }), from: 2015, to: new Date().getFullYear(), nivel: 'lic', oa: false, norma: 'apa', key: '' }); }

function form() {
  var c = cfg();
  return '<form class="pqf" id="pqf" novalidate>' +
    '<label class="pqb" for="pqtema"><b>' + L('1. Tema do trabalho', '1. Topic of your work') + '</b><span>' + L('Escreva em português, como no enunciado.', 'Write it as in your assignment.') + '</span></label>' +
    '<textarea id="pqtema" rows="2" placeholder="' + L('Ex.: Impacto da energia solar na eletrificação rural em Angola', 'E.g. Impact of solar energy on rural electrification in Angola') + '">' + esc(c.tema) + '</textarea>' +
    '<label class="pqb" for="pqtermos"><b>' + L('2. Termos de pesquisa em inglês', '2. Search terms in English') + '</b><span>' + L('O agente propõe-nos a partir do tema. Separe por vírgulas; pode editar.', 'The agent proposes them from your topic. Separate with commas; you can edit them.') + '</span></label>' +
    '<div class="pqrow"><input id="pqtermos" type="text" value="' + esc(c.termos) + '" placeholder="solar energy, rural electrification, Angola" autocomplete="off"><button type="button" class="avb avb2" data-pq="sug">' + L('Propor termos', 'Suggest terms') + '</button></div>' +
    '<fieldset class="pqu"><legend><b>' + L('3. Universidades', '3. Universities') + '</b> <span>' + L('Só entram trabalhos com autores destas instituições.', 'Only works with authors from these institutions are included.') + '</span></legend>' +
    UNIS.map(function (u) { return '<label><input type="checkbox" name="pqu" value="' + u.id + '"' + (c.unis.indexOf(u.id) > -1 ? ' checked' : '') + '> ' + esc(u.n) + '</label>'; }).join('') + '</fieldset>' +
    '<div class="pqopts">' +
    '<label>' + L('De', 'From') + ' <input id="pqfrom" type="number" min="1950" max="2100" value="' + c.from + '"></label>' +
    '<label>' + L('até', 'to') + ' <input id="pqto" type="number" min="1950" max="2100" value="' + c.to + '"></label>' +
    '<label>' + L('Nível', 'Level') + ' <select id="pqnivel"><option value="lic"' + (c.nivel === 'lic' ? ' selected' : '') + '>' + L('Licenciatura (até 15 fontes)', 'Bachelor (up to 15 sources)') + '</option><option value="mes"' + (c.nivel === 'mes' ? ' selected' : '') + '>' + L('Mestrado (até 30 fontes)', 'Master (up to 30 sources)') + '</option></select></label>' +
    '<label>' + L('Norma', 'Style') + ' <select id="pqnorma"><option value="apa"' + (c.norma === 'apa' ? ' selected' : '') + '>APA 7</option><option value="abnt"' + (c.norma === 'abnt' ? ' selected' : '') + '>ABNT NBR 6023</option><option value="np405"' + (c.norma === 'np405' ? ' selected' : '') + '>NP 405</option></select></label>' +
    '<label class="pqck"><input id="pqoa" type="checkbox"' + (c.oa ? ' checked' : '') + '> ' + L('Só acesso aberto (PDF gratuito)', 'Open access only (free PDF)') + '</label></div>' +
    '<details class="pqadv"><summary>' + L('Avançado', 'Advanced') + '</summary><label>' + L('Chave OpenAlex (opcional e gratuita, para muitas pesquisas por dia)', 'OpenAlex key (optional and free, for many searches a day)') + ' <input id="pqkey" type="password" autocomplete="off" value="' + esc(c.key) + '"></label></details>' +
    '<div class="pqgo"><button type="submit" class="btn">' + L('Pesquisar nas bases académicas', 'Search the academic databases') + '</button><span id="pqst" role="status" aria-live="polite"></span></div>' +
  '</form>';
}
function shell() {
  return '<div class="cvw pqw">' +
    '<header class="cvh"><span class="avst">' + L('Agente de pesquisa académica', 'Academic research agent') + '</span><h1>' + L('Fontes das grandes universidades, organizadas para o seu trabalho.', 'Sources from great universities, organised for your work.') + '</h1>' +
    '<p class="t">' + L('O agente procura só em trabalhos científicos com autores do MIT, Harvard, Stanford, Oxford, Cambridge, Yale e outras universidades que escolher. Nada de pesquisa geral na Internet. Depois organiza as fontes em cabeça, tronco e membros e gera as referências.', 'The agent searches only scientific works with authors from MIT, Harvard, Stanford, Oxford, Cambridge, Yale and other universities you choose. No general web search. Then it organises the sources into introduction, body and conclusion and generates the references.') + '</p>' +
    '<ul class="cvst"><li><b>250M+</b>' + L('trabalhos indexados', 'indexed works') + '</li><li><b>' + UNIS.length + '</b>' + L('universidades à escolha', 'universities to choose') + '</li><li><b>0 Kz</b>' + L('custo por pesquisa', 'per search') + '</li></ul></header>' +
    '<section class="pqs">' + form() + '</section>' +
    '<div id="pqbanner"></div><section id="pqout" class="pqout" aria-live="polite"></section>' +
    '<aside class="cvnote"><h2>' + L('Integridade académica', 'Academic integrity') + '</h2><p>' + L('O agente é uma ferramenta de apoio à pesquisa: encontra, seleciona e organiza fontes reais e verificáveis. Não escreve o trabalho por si. O texto, a análise e as conclusões têm de ser seus; leia cada fonte antes de a citar e confirme as referências com a norma da sua instituição. Dados bibliográficos: OpenAlex (licença CC0).', 'The agent is a research support tool: it finds, selects and organises real, verifiable sources. It does not write the work for you. The text, analysis and conclusions must be yours; read each source before citing it and check references against your institution’s style. Bibliographic data: OpenAlex (CC0 licence).') + '</p></aside>' +
  '</div>';
}
function readForm() {
  var c = cfg();
  c.tema = document.getElementById('pqtema').value.trim();
  c.termos = document.getElementById('pqtermos').value.trim();
  c.unis = [].slice.call(SEC.querySelectorAll('input[name=pqu]:checked')).map(function (x) { return x.value; });
  c.from = +document.getElementById('pqfrom').value || 2015; c.to = +document.getElementById('pqto').value || new Date().getFullYear();
  if (c.from > c.to) { var t = c.from; c.from = c.to; c.to = t; }
  c.nivel = document.getElementById('pqnivel').value; c.norma = document.getElementById('pqnorma').value;
  c.oa = document.getElementById('pqoa').checked; c.key = document.getElementById('pqkey').value.trim();
  save(); return c;
}
function status(t, err) { var s = document.getElementById('pqst'); if (s) { s.textContent = t; s.className = err ? 'err' : ''; } }
function getJSON(url) {
  return fetch(url).then(function (r) { if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; throw e; } return r.json(); });
}
function run() {
  var c = readForm();
  if (!c.tema && !c.termos) { status(L('Escreva o tema do trabalho.', 'Write the topic of your work.'), 1); document.getElementById('pqtema').focus(); return; }
  if (!c.termos) { c.termos = (G.AVITERMOS ? G.AVITERMOS.sugerir(c.tema) : []).join(', '); document.getElementById('pqtermos').value = c.termos; save(); }
  var terms = c.termos.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  if (!terms.length) { status(L('Indique pelo menos um termo de pesquisa.', 'Enter at least one search term.'), 1); return; }
  if (!c.unis.length) { status(L('Escolha pelo menos uma universidade.', 'Choose at least one university.'), 1); return; }
  var target = c.nivel === 'mes' ? 30 : 15, per = c.nivel === 'mes' ? 150 : 80;
  var base = { unis: c.unis, from: c.from, to: c.to, oa: c.oa, per: per, key: c.key };
  status(L('A pesquisar nas bases académicas…', 'Searching the academic databases…'));
  var btn = SEC.querySelector('.pqgo .btn'); btn.disabled = true;
  var q1 = buildQuery(terms, 'and'), used = q1;
  getJSON(apiUrl(Object.assign({ q: q1 }, base))).then(function (d) {
    if ((d.results || []).length >= target || terms.length < 2) return d;
    status(L('Poucos resultados com todos os termos; a alargar a pesquisa…', 'Few results with all terms; widening the search…'));
    used = buildQuery(terms, 'or');
    return getJSON(apiUrl(Object.assign({ q: used }, base))).then(function (d2) { return (d2.results || []).length > (d.results || []).length ? d2 : d; });
  }).then(function (d) {
    var items = triage(d.results || [], {}).slice(0, target);
    S.dossier = { tema: c.tema, q: used, unis: c.unis, from: c.from, to: c.to, oa: c.oa, nivel: c.nivel, total: (d.meta && d.meta.count) || 0, data: new Date().toISOString().slice(0, 10), live: true, items: items.map(pack), ex: [], notes: {} };
    save(); status(''); draw(true);
  }).catch(function (e) {
    status('', 0);
    banner(e && e.status === 429 ? L('O OpenAlex limitou as pesquisas por agora (muitas pesquisas seguidas). Espere uns minutos ou acrescente uma chave gratuita em Avançado.', 'OpenAlex is limiting searches right now (too many in a row). Wait a few minutes or add a free key under Advanced.') :
      e && e.status ? L('O OpenAlex respondeu com um erro (' + e.status + '). Tente de novo dentro de momentos.', 'OpenAlex returned an error (' + e.status + '). Try again in a moment.') :
      L('Não foi possível ligar às bases académicas a partir desta página. No visualizador da claude.ai os pedidos a outros sites estão bloqueados: abra a ferramenta no seu computador ou no site da AVI. Entretanto, veja um dossier real já preparado.', 'Could not reach the academic databases from this page. In the claude.ai viewer requests to other sites are blocked: open the tool on your computer or on the AVI site. Meanwhile, see a real dossier prepared earlier.'), !(e && e.status));
  }).then(function () { btn.disabled = false; });
}
/* Guarda só o necessário de cada trabalho. */
function pack(x) {
  var w = x.w;
  return { w: { id: w.id, doi: w.doi, display_name: titleOf(w), publication_year: w.publication_year, cited_by_count: w.cited_by_count, type: w.type,
    authorships: (w.authorships || []).slice(0, 25).map(function (a) { return { author: { display_name: a.author && a.author.display_name }, institutions: (a.institutions || []).map(function (i) { return { id: i.id, lineage: i.lineage }; }) }; }),
    primary_location: w.primary_location ? { source: w.primary_location.source ? { display_name: w.primary_location.source.display_name } : null, landing_page_url: w.primary_location.landing_page_url } : null,
    open_access: w.open_access ? { is_oa: w.open_access.is_oa, oa_url: w.open_access.oa_url } : null, best_oa_location: w.best_oa_location ? { pdf_url: w.best_oa_location.pdf_url } : null,
    primary_topic: w.primary_topic ? { display_name: w.primary_topic.display_name, subfield: w.primary_topic.subfield ? { display_name: w.primary_topic.subfield.display_name } : null } : null,
    biblio: w.biblio }, ab: x.ab, score: x.score };
}
function unisOf(w, sel) {
  var f = {};
  (w.authorships || []).forEach(function (a) { (a.institutions || []).forEach(function (i) { (i.lineage || [i.id]).concat([i.id]).forEach(function (id) { var u = uniById(id); if (u && (!sel || sel.indexOf(u.id) > -1)) f[u.n] = 1; }); }); });
  return Object.keys(f);
}
function src(x, D) {
  var w = x.w, nm = cfg().norma, a = authorsOf(w), oa = (w.best_oa_location && w.best_oa_location.pdf_url) || (w.open_access && w.open_access.is_oa && w.open_access.oa_url), d = doiUrl(w), pin = D.pin && D.pin.indexOf(w.id) > -1;
  var ab = x.ab || '', short = ab.length > 320 ? ab.slice(0, ab.lastIndexOf(' ', 320)) + '…' : ab;
  return '<li class="pqi' + (pin ? ' pin' : '') + '"><div class="pqih"><span class="pqy">' + esc(w.publication_year) + '</span>' + unisOf(w, D.unis).map(function (u) { return '<span class="pqun">' + esc(u) + '</span>'; }).join('') +
    (w.type === 'review' ? '<span class="pqrv">' + L('Revisão', 'Review') + '</span>' : '') + '<span class="pqct">' + (w.cited_by_count || 0) + L(' citações', ' citations') + '</span></div>' +
    '<h4>' + (d || (w.primary_location && w.primary_location.landing_page_url) ? '<a href="' + esc(d || w.primary_location.landing_page_url) + '" target="_blank" rel="noopener noreferrer">' + esc(titleOf(w)) + '</a>' : esc(titleOf(w))) + '</h4>' +
    '<p class="pqa">' + esc(a.slice(0, 4).join(', ') + (a.length > 4 ? ' et al.' : '')) + (venue(w) ? ' · <i>' + esc(venue(w)) + '</i>' : '') + '</p>' +
    (ab ? '<details class="pqab"><summary>' + esc(short) + '</summary><p>' + esc(ab) + '</p></details>' : '') +
    '<div class="pqia"><button type="button" class="avx" data-pqcite="' + esc(cite(w, nm)) + '">' + L('Copiar citação ', 'Copy citation ') + esc(cite(w, nm)) + '</button>' +
    (oa ? '<a class="avx" href="' + esc(oa) + '" target="_blank" rel="noopener noreferrer">' + L('PDF gratuito', 'Free PDF') + ' ↗</a>' : '') +
    '<button type="button" class="avx" data-pqpin="' + esc(w.id) + '" aria-pressed="' + pin + '">' + (pin ? L('Fixada ★', 'Pinned ★') : L('Fixar', 'Pin')) + '</button>' +
    '<button type="button" class="avx pqrm" data-pqex="' + esc(w.id) + '">' + L('Excluir', 'Remove') + '</button></div></li>';
}
var HEADQ = [['ctx', ['Contexto', 'Context'], ['Situe o tema com as fontes acima: o que já se sabe e porque importa.', 'Set the scene with the sources above: what is known and why it matters.']],
  ['prob', ['Problema', 'Problem'], ['Que problema concreto, de preferência em Angola, o trabalho vai estudar?', 'What concrete problem, ideally in Angola, will the work study?']],
  ['perg', ['Pergunta de investigação', 'Research question'], ['Uma pergunta clara a que o trabalho responde.', 'One clear question the work answers.']],
  ['obj', ['Objetivos', 'Objectives'], ['Objetivo geral e 2 a 4 objetivos específicos.', 'General objective and 2 to 4 specific objectives.']]];
var LIMBQ = [['sin', ['Síntese', 'Synthesis'], ['O que as fontes mostram, em conjunto, sobre a sua pergunta.', 'What the sources show, together, about your question.']],
  ['lac', ['Limitações e lacunas', 'Limitations and gaps'], ['O que ainda não se sabe, sobretudo para o contexto angolano.', 'What is still unknown, especially for the Angolan context.']],
  ['rec', ['Recomendações', 'Recommendations'], ['Propostas práticas e investigação futura.', 'Practical proposals and future research.']]];
function notes(list, D) {
  return '<div class="pqn">' + list.map(function (q) { return '<label><b>' + esc(en() ? q[1][1] : q[1][0]) + '</b><textarea data-pqnote="' + q[0] + '" rows="3" placeholder="' + esc(en() ? q[2][1] : q[2][0]) + '">' + esc((D.notes || {})[q[0]] || '') + '</textarea></label>'; }).join('') + '</div>';
}
function current(D) {
  var ex = D.ex || [], pin = D.pin || [];
  var items = D.items.filter(function (x) { return ex.indexOf(x.w.id) < 0; });
  items.sort(function (a, b) { return (pin.indexOf(b.w.id) > -1) - (pin.indexOf(a.w.id) > -1) || b.score - a.score; });
  return items;
}
function dossier() {
  var D = S.dossier; if (!D) return '';
  var items = current(D), O = organize(items, {}), nm = cfg().norma;
  var all = items.slice().sort(function (a, b) { return firstLast(a.w) < firstLast(b.w) ? -1 : 1; });
  var nh = 0;
  return '<header class="pqdh"><span class="avst">' + (D.demo ? L('Dossier de exemplo, dados reais', 'Sample dossier, real data') : L('O seu dossier', 'Your dossier')) + '</span><h2>' + esc(D.tema || D.q) + '</h2>' +
    '<p class="pqmeta">' + L(items.length + ' fontes selecionadas de ' + (D.total || 0).toLocaleString('pt-PT') + ' trabalhos encontrados', items.length + ' sources selected from ' + (D.total || 0).toLocaleString('en-GB') + ' works found') + ' · ' + esc(D.from) + '–' + esc(D.to) + ' · ' + esc(D.unis.map(function (i) { var u = uniById(i); return u ? u.n : i; }).join(', ')) + (D.oa ? ' · ' + L('só acesso aberto', 'open access only') : '') + ' · ' + L('pesquisa de ', 'searched on ') + esc(D.data) + '</p>' +
    '<p class="pqmeta">' + L('Termos usados: ', 'Terms used: ') + '<code>' + esc(D.q) + '</code></p>' +
    '<div class="pqtools"><button type="button" class="avb" data-pq="copy">' + L('Copiar dossier', 'Copy dossier') + '</button>' + (G.self === G.top ? '<button type="button" class="avb avb2" data-pq="print">' + L('Imprimir ou guardar PDF', 'Print or save PDF') + '</button>' : '') +
    ((D.ex || []).length ? '<button type="button" class="avx" data-pq="undo">' + L('Repor fontes excluídas (' + D.ex.length + ')', 'Restore removed sources (' + D.ex.length + ')') + '</button>' : '') + '</div></header>' +
    '<nav class="pqtoc" aria-label="' + L('Partes do dossier', 'Dossier parts') + '"><a href="#pq-cab">' + L('Cabeça', 'Introduction') + '</a><a href="#pq-tro">' + L('Tronco', 'Body') + '</a><a href="#pq-mem">' + L('Membros', 'Conclusion') + '</a><a href="#pq-ref">' + L('Referências', 'References') + '</a></nav>' +
    '<section class="pqp" id="pq-cab"><h3><span>1</span>' + L('Cabeça · Introdução', 'Head · Introduction') + '</h3><p class="pqhint">' + L('Revisões e trabalhos de referência que dão o contexto do tema.', 'Reviews and landmark works that give the topic’s context.') + '</p><ol class="pql">' + O.head.map(function (x) { return src(x, D); }).join('') + '</ol>' + notes(HEADQ, D) + '</section>' +
    '<section class="pqp" id="pq-tro"><h3><span>2</span>' + L('Tronco · Desenvolvimento', 'Trunk · Body') + '</h3><p class="pqhint">' + L('As fontes agrupadas por subtema (classificação OpenAlex, em inglês). Cada grupo pode ser um capítulo ou secção.', 'Sources grouped by subtopic (OpenAlex classification). Each group can become a chapter or section.') + '</p>' +
      O.body.map(function (g) { nh++; return '<div class="pqg"><h4 class="pqgt">2.' + nh + ' ' + esc(g.t) + ' <small>' + g.s.length + L(' fontes', ' sources') + '</small></h4><ol class="pql">' + g.s.map(function (x) { return src(x, D); }).join('') + '</ol><label class="pqgn"><b>' + L('As suas notas para esta secção', 'Your notes for this section') + '</b><textarea data-pqnote="g' + nh + '" rows="3" placeholder="' + L('O que dizem estas fontes? Onde concordam e onde discordam?', 'What do these sources say? Where do they agree and disagree?') + '">' + esc((D.notes || {})['g' + nh] || '') + '</textarea></label></div>'; }).join('') + '</section>' +
    '<section class="pqp" id="pq-mem"><h3><span>3</span>' + L('Membros · Conclusão', 'Limbs · Conclusion') + '</h3><p class="pqhint">' + L('Os trabalhos mais recentes: mostram o estado atual e o que falta estudar.', 'The most recent works: they show the current state and what remains to be studied.') + '</p>' + (O.limbs.length ? '<ol class="pql">' + O.limbs.map(function (x) { return src(x, D); }).join('') + '</ol>' : '<p class="pqhint">' + L('Não há fontes dos últimos 3 anos nesta seleção. Alargue o período ou retire o filtro de acesso aberto.', 'No sources from the last 3 years in this selection. Widen the period or remove the open-access filter.') + '</p>') + notes(LIMBQ, D) + '</section>' +
    '<section class="pqp" id="pq-ref"><h3><span>4</span>' + L('Referências', 'References') + ' · ' + { apa: 'APA 7', abnt: 'ABNT NBR 6023', np405: 'NP 405' }[nm] + '</h3><p class="pqhint">' + L('Por ordem alfabética. Todas existem e têm ligação à fonte; confirme nomes e títulos com a norma da sua instituição.', 'In alphabetical order. All exist and link to the source; check names and titles against your institution’s style.') + '</p><ol class="pqref">' + all.map(function (x) { return '<li>' + ref(x.w, nm, true) + '</li>'; }).join('') + '</ol></section>';
}
function plain() {
  var D = S.dossier, items = current(D), O = organize(items, {}), nm = cfg().norma, n = D.notes || {}, out = [];
  out.push(D.tema || D.q, '');
  out.push(L('1. CABEÇA · INTRODUÇÃO', '1. HEAD · INTRODUCTION'));
  O.head.forEach(function (x) { out.push('- ' + cite(x.w, nm) + ' ' + titleOf(x.w)); });
  HEADQ.forEach(function (q) { if (n[q[0]]) out.push((en() ? q[1][1] : q[1][0]) + ': ' + n[q[0]]); });
  out.push('', L('2. TRONCO · DESENVOLVIMENTO', '2. TRUNK · BODY'));
  O.body.forEach(function (g, i) { out.push('2.' + (i + 1) + ' ' + g.t); g.s.forEach(function (x) { out.push('- ' + cite(x.w, nm) + ' ' + titleOf(x.w)); }); if (n['g' + (i + 1)]) out.push(L('Notas: ', 'Notes: ') + n['g' + (i + 1)]); });
  out.push('', L('3. MEMBROS · CONCLUSÃO', '3. LIMBS · CONCLUSION'));
  O.limbs.forEach(function (x) { out.push('- ' + cite(x.w, nm) + ' ' + titleOf(x.w)); });
  LIMBQ.forEach(function (q) { if (n[q[0]]) out.push((en() ? q[1][1] : q[1][0]) + ': ' + n[q[0]]); });
  out.push('', L('REFERÊNCIAS', 'REFERENCES'));
  items.slice().sort(function (a, b) { return firstLast(a.w) < firstLast(b.w) ? -1 : 1; }).forEach(function (x) { out.push(ref(x.w, nm, false)); });
  out.push('', L('Fontes encontradas com o agente de pesquisa da AVI (dados OpenAlex, CC0) em ', 'Sources found with the AVI research agent (OpenAlex data, CC0) on ') + D.data + '.');
  return out.join('\n');
}
function copyText(t, okMsg) {
  function fb() { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); toast(ok ? okMsg : L('Não foi possível copiar. Selecione o texto manualmente.', 'Could not copy. Select the text manually.')); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(okMsg); }, fb); else fb();
}
function toast(t) { var e = document.createElement('div'); e.className = 'pqtoast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }
var DEMOS = [{ f: 'data/demo-solar.json', t: ['Energia solar e eletrificação rural', 'Solar energy and rural electrification'] }, { f: 'data/demo-saude.json', t: ['Aprendizagem automática no diagnóstico médico', 'Machine learning in medical diagnosis'] }];
function banner(msg, demo) {
  var b = document.getElementById('pqbanner'); if (!b) return;
  b.innerHTML = '<div class="pqbn' + (demo ? '' : ' err') + '" role="alert"><p>' + esc(msg) + '</p>' + (demo ? '<div>' + DEMOS.map(function (d, i) { return '<button type="button" class="avb avb2" data-pqdemo="' + i + '">' + esc(en() ? d.t[1] : d.t[0]) + '</button>'; }).join('') + '</div>' : '') + '</div>';
}
function loadDemo(i) {
  (G.AVIPQ_DEMOS && G.AVIPQ_DEMOS[i] ? Promise.resolve({ ok: true, json: function () { return G.AVIPQ_DEMOS[i]; } }) : fetch(DEMOS[i].f)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    S.dossier = Object.assign({ ex: [], pin: [], notes: {}, demo: true }, d, { items: d.items }); save();
    document.getElementById('pqbanner').innerHTML = ''; draw(true);
  }).catch(function () { banner(L('Não foi possível abrir o exemplo.', 'Could not open the sample.'), false); });
}
function draw(scroll) {
  var o = document.getElementById('pqout'); if (!o) return;
  o.innerHTML = dossier();
  if (scroll && S.dossier) { var h = o.querySelector('h2'); if (h) { o.scrollIntoView({ block: 'start' }); scrollBy(0, -80); h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
var noteT = 0;
function bind() {
  SEC.addEventListener('submit', function (e) { if (e.target.id === 'pqf') { e.preventDefault(); run(); } });
  SEC.addEventListener('change', function (e) { if (e.target.id === 'pqnorma') { readForm(); draw(); } });
  SEC.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-pqnote');
    if (k && S.dossier) { (S.dossier.notes = S.dossier.notes || {})[k] = e.target.value; clearTimeout(noteT); noteT = setTimeout(save, 400); }
  });
  SEC.addEventListener('click', function (e) {
    var t = e.target.closest('button,a'); if (!t) return;
    var a = t.getAttribute('data-pq'), D = S.dossier;
    if (a === 'sug') { var tm = document.getElementById('pqtema').value; var s = G.AVITERMOS ? G.AVITERMOS.sugerir(tm) : []; if (!s.length) { status(L('Escreva primeiro o tema.', 'Write the topic first.'), 1); return; } document.getElementById('pqtermos').value = s.join(', '); readForm(); status(L('Termos propostos. Reveja-os antes de pesquisar.', 'Terms proposed. Review them before searching.')); return; }
    if (a === 'copy' && D) { copyText(plain(), L('Dossier copiado. Cole-o no Word ou no Google Docs.', 'Dossier copied. Paste it into Word or Google Docs.')); return; }
    if (a === 'print') { document.body.classList.add('pqprint'); setTimeout(function () { try { G.print(); } catch (x) {} document.body.classList.remove('pqprint'); }, 50); return; }
    if (a === 'undo' && D) { D.ex = []; save(); draw(); return; }
    if (t.hasAttribute('data-pqcite')) { copyText(t.getAttribute('data-pqcite'), L('Citação copiada.', 'Citation copied.')); return; }
    if (t.hasAttribute('data-pqex') && D) { (D.ex = D.ex || []).push(t.getAttribute('data-pqex')); save(); draw(); toast(L('Fonte excluída. Pode repô-la no topo do dossier.', 'Source removed. You can restore it at the top of the dossier.')); return; }
    if (t.hasAttribute('data-pqpin') && D) { var id = t.getAttribute('data-pqpin'), p = D.pin = D.pin || [], i = p.indexOf(id); if (i > -1) p.splice(i, 1); else p.push(id); save(); draw(); return; }
    if (t.hasAttribute('data-pqdemo')) { loadDemo(+t.getAttribute('data-pqdemo')); return; }
  });
}
function show(sec) {
  SEC = sec; var k = en() ? 'en' : 'pt';
  if (built !== k) { sec.innerHTML = shell(); built = k; draw(); }
  if (!bound) { bind(); bound = true; }
  if (!S.dossier && G.self !== G.top) banner(L('Neste visualizador a pesquisa ao vivo está bloqueada (a claude.ai não deixa as páginas ligar a outros sites). Veja um dossier real já preparado ou abra a ferramenta no seu computador.', 'In this viewer live search is blocked (claude.ai does not let pages connect to other sites). See a real dossier prepared earlier, or open the tool on your computer.'), true);
  scrollTo(0, 0);
}
G.AVIPQ = { show: show, reset: function () { built = ''; }, _t: { abstractText: abstractText, splitName: splitName, initials: initials, ref: ref, cite: cite, triage: triage, organize: organize, buildQuery: buildQuery, apiUrl: apiUrl, pack: pack, UNIS: UNIS } };
if (typeof module !== 'undefined') module.exports = G.AVIPQ;
})();
