/* ============ AVI, Academia Virtual Internacional — aplicação ============
   Tudo corre no aparelho do estudante:
   - o progresso fica guardado neste aparelho (localStorage) e pode ser apagado a qualquer momento;
   - o código Python corre no próprio navegador (js/py.js), também sem Internet;
   - o pedido de certificado só sai do aparelho se o estudante o enviar pelo WhatsApp. */
(function () {
'use strict';
var SEC = document.getElementById('avi'), VER = document.getElementById('verificar'), CATS = document.getElementById('catalogo'), PQS = document.getElementById('pesquisa');
if (!SEC) return;
var C = window.AVI_CURSO, PY = window.AVIPY, CERT = window.AVICERT, CFG = window.AVI_CFG || {};
var WA = CFG.whatsapp || '244945210073';
function en() { return window.KLG === 'en'; }
function L(p, e) { return en() ? e : p; }
function T2(a) { return en() ? a[1] : a[0]; }
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var LOGO = '<img class="avl" src="img/logo-avi-s.webp" alt="" width="240" height="151">';
var LOGOBIG = '<img class="avlb" src="img/logo-avi.webp" alt="AVI" width="640" height="402">';
var NL = C.L.length, NQ = C.Q.length;
var MIN = C.L.reduce(function (a, l) { return a + l.m; }, 0);
function dur() { var h = Math.floor(MIN / 60), m = MIN % 60; return h + ' h' + (m ? ' ' + m + ' min' : ''); }
function angolaDate() { var d = new Date(Date.now() + 36e5); return d.toISOString().slice(0, 10); } // Angola: UTC+1, sem hora de verão
function fmtDate(iso) {
  var p = String(iso || '').split('-'); if (p.length < 3) return iso || '';
  var M = en() ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return en() ? (+p[2]) + ' ' + M[+p[1] - 1] + ' ' + p[0] : (+p[2]) + ' de ' + M[+p[1] - 1] + ' de ' + p[0];
}

/* ---------------- progresso guardado neste aparelho ---------------- */
var KEY = 'avi:' + C.id + ':v1', canStore = true;
function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { canStore = false; return {}; } }
var P0 = load();
var S = {
  scr: P0.scr || 'cat', les: P0.les || 0, done: P0.done || {}, ex: P0.ex || {}, sav: !!P0.sav,
  ans: {}, sub: false, best: P0.best || 0, name: P0.name || '', req: P0.req || '', cert: P0.cert || '', chat: []
};
if (S.scr === 'lesson' && !(S.les >= 0 && S.les < NL)) S.scr = 'course';
var saveT = 0;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(function () {
    try { localStorage.setItem(KEY, JSON.stringify({ scr: S.scr, les: S.les, done: S.done, ex: S.ex, sav: S.sav, best: S.best, name: S.name, req: S.req, cert: S.cert })); } catch (e) { canStore = false; }
  }, 150);
}
function resetAll() { S.done = {}; S.ex = {}; S.best = 0; S.name = ''; S.req = ''; S.cert = ''; S.ans = {}; S.sub = false; S.chat = []; S.les = 0; try { localStorage.removeItem(KEY); } catch (e) {} }
function nDone() { var n = 0; for (var i = 0; i < NL; i++) if (S.done[i]) n++; return n; }
function nEx() { var n = 0; for (var i = 0; i < NL; i++) if (S.ex[i] && S.ex[i].ok) n++; return n; }
function pct() { return Math.round(nDone() / NL * 100); }
function eligible() { return nDone() === NL && nEx() === NL && S.best >= C.passa; }

/* ---------------- tutor: procura a resposta no texto das aulas ---------------- */
var STOP = ' a o as os um uma de da do das dos e é em no na nos nas para por com que se ao à como qual quais o que what is the a an of in on for to and how does do which why are can i with que é isto serve faz fazer'.split(' ');
function toks(t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0; }).map(function (w) { return w.slice(0, 6); }); }
function ask(q) {
  var qt = toks(q), best = null, bs = 0;
  C.L.forEach(function (l, li) {
    l.s.forEach(function (s, si) {
      var tx = toks(T2(s.h) + ' ' + T2(s.p) + ' ' + (s.c || '')), hd = toks(T2(s.h) + ' ' + T2(l.t)), sc = 0;
      qt.forEach(function (w) { if (tx.indexOf(w) > -1) sc += 1; if (hd.indexOf(w) > -1) sc += .5; });
      if (sc > bs) { bs = sc; best = { li: li, si: si }; }
    });
  });
  if (!best || bs < Math.max(1, Math.ceil(qt.length / 2))) return { t: L('Não encontrei a resposta nas aulas deste curso. Tente outras palavras, ou peça ajuda a um professor da comunidade AVI pelo WhatsApp.', 'I could not find the answer in this course’s lessons. Try other words, or ask an AVI community teacher on WhatsApp.'), wa: 1 };
  var s = C.L[best.li].s[best.si];
  return { t: T2(s.p), r: L('Aula ', 'Lesson ') + (best.li + 1) + ' · ' + T2(s.h), li: best.li };
}

/* ---------------- correção dos exercícios ---------------- */
function lines(s) { return s === '' ? 0 : s.split('\n').length; }
function norm(o) { return String(o || '').split('\n').map(function (l) { return l.replace(/\s+$/, ''); }).join('\n').replace(/\n+$/, ''); }
function loose(o) { return norm(o).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ''); }
function tests(x) {
  var out = [], posts = x.post || [''];
  posts.forEach(function (po) { x.pre.forEach(function (pr) { out.push({ pre: pr, post: po }); }); });
  return out;
}
function exec1(code, t) {
  var pre = t.pre ? t.pre + '\n' : '', post = t.post ? '\n' + t.post : '';
  var r = PY.run(pre + code + post);
  if (r.error) {
    var off = lines(t.pre ? t.pre : '') , cl = lines(code);
    var ln = r.error.line - off;
    r.error.where = ln >= 1 && ln <= cl ? 'code' : (ln > cl ? 'post' : 'pre');
    r.error.uline = ln;
  }
  return r;
}
function errText(e) {
  var where = e.where === 'code' ? L('Linha ', 'Line ') + e.uline + ': ' : '';
  var msg = e.type + (e.msg && e.type !== 'TimeoutError' && e.type !== 'OutputLimit' ? ': ' + e.msg : '');
  if (e.type === 'TimeoutError') msg = L('O programa não terminou', 'The program did not finish');
  if (e.where === 'post' && e.type === 'NameError') return { h: msg, d: L('A função pedida no enunciado não foi encontrada. Confirme o nome exato e que a definiu com def.', 'The function asked for in the instructions was not found. Check the exact name and that you defined it with def.') };
  return { h: where + msg, d: PY.explain(e, en() ? 'en' : 'pt') };
}
function varsLine(t) { return (t.pre ? t.pre.split('\n').join(', ') : '') + (t.post ? (t.pre ? ' · ' : '') + t.post.replace(/^print\((.*)\)$/, '$1') : ''); }

/* ---------------- desenho da aplicação ---------------- */
function nav() {
  var it = [['cat', L('Catálogo', 'Catalogue')], ['course', L('O meu curso', 'My course')], ['quiz', L('Avaliação', 'Assessment')], ['cert', L('Certificado', 'Certificate')]];
  return '<nav class="avn" aria-label="' + L('Navegação do curso', 'Course navigation') + '">' + it.map(function (x) { var on = S.scr === x[0] || (x[0] === 'course' && S.scr === 'lesson'); return '<button type="button" data-av="' + x[0] + '"' + (on ? ' aria-current="page" class="on"' : '') + '>' + esc(x[1]) + '</button>'; }).join('') + '</nav>';
}
function ring() { var p = pct(), r = 15.9, c = 2 * Math.PI * r; return '<svg class="avr" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="' + r + '" fill="none" stroke="#E2E6F0" stroke-width="3.2"/><circle cx="18" cy="18" r="' + r + '" fill="none" stroke="#1B2FA6" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="' + (c * p / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 18 18)"/></svg><b>' + p + '%</b><span class="sr">' + L('do curso concluído', 'of the course completed') + '</span>'; }
var CAT = [
  { t: C.t, c: '#1B2FA6', k: 'py', on: 1 },
  { t: ['Catálogo mundial', 'World catalogue'], c: '#0A1F44', k: 'wd', on: 2 }];
function cover(k, c) {
  var g = { py: '<path d="M18 30l-8 8 8 8M42 30l8 8-8 8M34 26l-8 24" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    mt: '<path d="M10 48h44M14 48c6-24 12-24 18 0s12-30 18-34" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    gs: '<path d="M12 48h40M16 48V36M26 48V28M36 48V32M46 48V20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    wd: '<g stroke="#fff" stroke-width="2.4" fill="none"><circle cx="32" cy="34" r="16"/><path d="M16 34h32M32 18c-6 5-6 27 0 32M32 18c6 5 6 27 0 32"/></g><path d="M24 14l8-5 8 5" stroke="#D4AF37" stroke-width="2.4" fill="none"/>',
    dt: '<g fill="#fff"><circle cx="16" cy="40" r="3.5"/><circle cx="26" cy="30" r="3.5"/><circle cx="36" cy="36" r="3.5"/><circle cx="46" cy="20" r="3.5"/></g><path d="M16 40l10-10 10 6 10-16" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>' }[k];
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="' + c + '"/><circle cx="56" cy="8" r="22" fill="#fff" opacity=".08"/>' + g + '</svg>';
}
function scrCat() {
  return '<div class="avh"><h4>' + L('Percursos', 'Learning paths') + '</h4><p>' + L('Comece pelo curso da AVI, com exercícios corrigidos e certificado. Depois continue com os cursos abertos das grandes universidades.', 'Start with the AVI course, with corrected exercises and a certificate. Then continue with open courses from the great universities.') + '</p></div><div class="avc">' +
    CAT.map(function (x) {
      return '<div class="avk' + (x.on ? '' : ' off') + '">' + cover(x.k, x.c) + '<div><b>' + esc(T2(x.t)) + '</b><span>' + (x.on === 2 ? L((window.AVICAT ? AVICAT.count : '') + ' cursos gratuitos do MIT, Harvard, Stanford, Oxford, Yale e Cambridge, com guia de estudo AVI', (window.AVICAT ? AVICAT.count : '') + ' free courses from MIT, Harvard, Stanford, Oxford, Yale and Cambridge, with an AVI study guide') : NL + L(' aulas · ', ' lessons · ') + dur() + ' · ' + NL + L(' exercícios · ', ' exercises · ') + T2(C.nivel)) + '</span>' +
        (x.on === 2 ? '<a class="avb" href="#catalogo">' + L('Explorar', 'Explore') + '</a>' : '<button type="button" class="avb" data-av="course">' + (nDone() || nEx() ? L('Continuar', 'Continue') : L('Começar', 'Start')) + '</button>') + '</div></div>';
    }).join('') + '</div>' + privacy();
}
function privacy() {
  return '<div class="avpv"><p>' + (canStore ? L('O seu progresso fica guardado só neste aparelho. Nada é enviado: o pedido de certificado só sai do aparelho se o enviar pelo WhatsApp.', 'Your progress is saved on this device only. Nothing is sent: the certificate request only leaves the device if you send it on WhatsApp.') : L('Este navegador não permite guardar o progresso: ele perde-se ao fechar a página.', 'This browser does not allow saving progress: it is lost when you close the page.')) + '</p>' +
    (nDone() || nEx() || S.req || S.cert ? '<button type="button" class="avx" data-reset="1">' + L('Apagar o meu progresso', 'Delete my progress') + '</button>' : '') + '</div>';
}
function scrCourse() {
  return '<div class="avh avh2"><div><h4>' + esc(T2(C.t)) + '</h4><p>' + L('Python para iniciantes · conteúdo escrito pela equipa AVI', 'Python for beginners · content written by the AVI team') + '</p></div><div class="avpr">' + ring() + '</div></div><ol class="avls">' +
    C.L.map(function (l, i) {
      var d = S.done[i], ok = S.ex[i] && S.ex[i].ok;
      return '<li><button type="button" data-les="' + i + '"><span class="n' + (d ? ' d' : '') + '">' + (d ? '✓' : i + 1) + '</span><span><b>' + esc(T2(l.t)) + '</b><i>' + l.m + ' min · ' + (ok ? L('exercício resolvido', 'exercise solved') : L('com exercício', 'with exercise')) + (d ? ' · ' + L('concluída', 'completed') : '') + '</i></span></button></li>';
    }).join('') +
    '<li><button type="button" data-av="quiz"><span class="n' + (S.best >= C.passa ? ' d' : '') + '">★</span><span><b>' + L('Avaliação final', 'Final assessment') + '</b><i>' + NQ + L(' perguntas · aprovação com ', ' questions · pass with ') + C.passa + L(' certas', ' correct') + (S.best ? ' · ' + L('melhor resultado ', 'best result ') + S.best + '/' + NQ : '') + '</i></span></button></li></ol>' + privacy();
}
function scrLesson() {
  var i = S.les, l = C.L[i], x = l.x, st = S.ex[i] || {};
  var h = '<div class="avlh"><button type="button" class="avx" data-av="course">← ' + L('Aulas', 'Lessons') + '</button><span>' + L('Aula ', 'Lesson ') + (i + 1) + ' / ' + NL + '</span></div><h4 class="avt">' + esc(T2(l.t)) + '</h4>';
  h += S.sav ? '<div class="avm sv">' + L('Modo poupança de dados: a aula segue em texto, sem vídeo.', 'Data-saver mode: the lesson continues as text, without video.') + '</div>' : '<div class="avm"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>' + L('Vídeo da aula · disponível no lançamento. A aula completa está em texto, abaixo.', 'Lesson video · available at launch. The full lesson is in text below.') + '</span></div>';
  l.s.forEach(function (s) { h += '<h5>' + esc(T2(s.h)) + '</h5><p>' + esc(T2(s.p)) + '</p>' + (s.c ? '<pre class="avcd"><code>' + esc(s.c) + '</code></pre><button type="button" class="avtry" data-try="' + esc(s.c) + '">' + L('Experimentar no editor', 'Try it in the editor') + '</button>' : ''); });
  var t0 = tests(x)[0];
  h += '<section class="avex" aria-labelledby="avext"><h5 id="avext"><span>' + L('Exercício', 'Exercise') + '</span>' + (st.ok ? '<em class="okb">✓ ' + L('Resolvido', 'Solved') + '</em>' : '') + '</h5><p>' + esc(T2(x.e)) + '</p>' +
    (x.v ? '<p class="avvx">' + L('Valores de teste ao carregar em Executar: ', 'Test values when you press Run: ') + '<code>' + esc(varsLine(t0)) + '</code>. ' + L('Em Verificar, o AVI usa mais ' + (tests(x).length - 1) + ' conjuntos de valores.', 'In Check, AVI uses ' + (tests(x).length - 1) + ' more sets of values.') + '</p>' : '<p class="avvx">' + L('Em Verificar, o AVI chama a sua função com ' + tests(x).length + ' valores diferentes.', 'In Check, AVI calls your function with ' + tests(x).length + ' different values.') + '</p>') +
    '<div class="ed"><pre class="edg" aria-hidden="true"></pre><label class="sr" for="avcode">' + L('Editor de código Python', 'Python code editor') + '</label><textarea id="avcode" class="edt" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-describedby="avedk">' + esc(st.code != null ? st.code : x.st) + '</textarea></div>' +
    '<p id="avedk" class="avedk">' + L('Tab acrescenta 4 espaços · Ctrl + Enter executa · Esc e depois Tab para sair do editor', 'Tab adds 4 spaces · Ctrl + Enter runs · Esc then Tab to leave the editor') + '</p>' +
    '<div class="avea"><button type="button" class="avb" data-run="1">▶ ' + L('Executar', 'Run') + '</button><button type="button" class="avb avb2" data-chk="1">' + L('Verificar', 'Check') + '</button><button type="button" class="avx" data-hint="1">' + L('Dica', 'Hint') + '</button><button type="button" class="avx" data-rst="1">' + L('Recomeçar', 'Start over') + '</button>' + ((st.tries || 0) >= 2 || st.ok ? '<button type="button" class="avx" data-sol="1">' + L('Ver solução', 'Show solution') + '</button>' : '') + '</div>' +
    '<div class="avo2" id="avout" aria-live="polite"></div></section>';
  var last = i === NL - 1;
  h += st.ok ? '<button type="button" class="avb avnext" data-done="' + i + '">' + (last ? L('Concluir e fazer a avaliação', 'Complete and take the assessment') : L('Concluir e seguir para a próxima aula', 'Complete and go to the next lesson')) + '</button>'
    : '<p class="avlock">' + L('Resolva o exercício para concluir esta aula.', 'Solve the exercise to complete this lesson.') + '</p>';
  return '<div class="avlg"><article class="avle">' + h + '</article>' + tutor() + '</div>';
}
function tutor() {
  return '<aside class="avtu" aria-label="' + L('Tutor', 'Tutor') + '"><div class="avth"><b>' + L('Tutor da aula', 'Lesson tutor') + '</b><span>' + L('Pergunte sobre o curso', 'Ask about the course') + '</span></div><div class="avtm" aria-live="polite">' +
    (S.chat.length ? S.chat.map(function (m) { return '<div class="' + (m.u ? 'u' : 'b') + '">' + esc(m.t) + (m.r ? '<small>' + esc(m.r) + '</small>' : '') + (m.wa ? '<a class="avtw" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(L('Olá, AVI. Tenho uma dúvida sobre o curso: ', 'Hello, AVI. I have a question about the course: ') + (m.q || '')) + '" target="_blank" rel="noopener noreferrer">' + L('Perguntar no WhatsApp', 'Ask on WhatsApp') + '</a>' : '') + '</div>'; }).join('') : '<p class="avte">' + L('Experimente: «o que é uma variável?» ou «para que serve o while?»', 'Try: “what is a variable?” or “what is while for?”') + '</p>') +
    '</div><form class="avtf" data-tf="1"><label class="sr" for="avq">' + L('A sua pergunta', 'Your question') + '</label><input id="avq" maxlength="160" autocomplete="off" placeholder="' + L('Escreva a sua pergunta', 'Type your question') + '"><button type="submit" class="avb">' + L('Perguntar', 'Ask') + '</button></form>' +
    '<p class="avtn">' + L('Nesta versão, o tutor procura a resposta no texto das aulas e indica onde a encontrou. No lançamento, explicará por palavras próprias, sempre com base nas aulas.', 'In this version, the tutor looks for the answer in the lesson text and shows where it found it. At launch, it will explain in its own words, always based on the lessons.') + '</p></aside>';
}
function score() { var n = 0; C.Q.forEach(function (q, i) { if (S.ans[i] === q.a) n++; }); return n; }
function checklist() {
  return '<ul class="avck"><li class="' + (nDone() === NL ? 'ok' : '') + '">' + L('Aulas concluídas: ', 'Lessons completed: ') + nDone() + '/' + NL + '</li><li class="' + (nEx() === NL ? 'ok' : '') + '">' + L('Exercícios resolvidos: ', 'Exercises solved: ') + nEx() + '/' + NL + '</li><li class="' + (S.best >= C.passa ? 'ok' : '') + '">' + L('Avaliação final: ', 'Final assessment: ') + (S.best ? S.best + '/' + NQ : L('por fazer', 'not taken')) + ' (' + L('mínimo ', 'minimum ') + C.passa + ')</li></ul>';
}
function scrQuiz() {
  var h = '<div class="avh"><h4>' + L('Avaliação final', 'Final assessment') + '</h4><p>' + L('Responda às ' + NQ + ' perguntas. Para o certificado precisa de ' + C.passa + ' certas e de ter concluído as ' + NL + ' aulas. Pode repetir quantas vezes quiser: fica o melhor resultado.', 'Answer the ' + NQ + ' questions. For the certificate you need ' + C.passa + ' correct and all ' + NL + ' lessons completed. You can retry as often as you like: your best result counts.') + '</p></div><form class="avq" data-qf="1">';
  C.Q.forEach(function (q, i) {
    h += '<fieldset><legend>' + (i + 1) + '. ' + esc(T2(q.q)) + '</legend>' + q.o.map(function (o, j) {
      var cls = ''; if (S.sub) { if (j === q.a) cls = ' ok'; else if (S.ans[i] === j) cls = ' no'; }
      return '<label class="avo' + cls + '"><input type="radio" name="q' + i + '" value="' + j + '"' + (S.ans[i] === j ? ' checked' : '') + (S.sub ? ' disabled' : '') + '> ' + esc(T2(o)) + '</label>';
    }).join('') + '</fieldset>';
  });
  if (S.sub) {
    var sc = score(), ok = sc >= C.passa;
    h += '<div class="avsr ' + (ok ? 'ok' : 'no') + '" role="status"><b>' + sc + ' / ' + NQ + '</b> ' + (ok ? (nDone() === NL ? L('Aprovado. Já pode pedir o certificado.', 'Passed. You can now request the certificate.') : L('Aprovado na avaliação. Conclua as aulas que faltam para pedir o certificado.', 'Passed the assessment. Complete the remaining lessons to request the certificate.')) : L('Ainda não foi desta. Reveja as aulas e tente de novo.', 'Not this time. Review the lessons and try again.')) + '</div>' +
      (ok && eligible() ? '<button type="button" class="avb" data-av="cert">' + L('Pedir certificado', 'Request certificate') + '</button> ' : '') + '<button type="button" class="avb' + (ok ? ' avb2' : '') + '" data-retry="1">' + L('Tentar de novo', 'Try again') + '</button>';
  } else h += '<button type="submit" class="avb">' + L('Entregar respostas', 'Submit answers') + '</button>';
  return h + '</form>';
}
function certCard(p, mode) {
  // mode: 'pend' (pedido ainda não emitido), 'ok' (oficial), 'test' (assinado com a chave de teste)
  var wm = mode === 'pend' ? L('PENDENTE DE EMISSÃO', 'PENDING ISSUE') : mode === 'test' ? L('TESTE · SEM VALOR', 'TEST · NO VALUE') : '';
  return '<div class="avce' + (mode === 'ok' ? ' fin' : '') + '" id="avcard">' + (wm ? '<span class="wm" aria-hidden="true">' + wm + '</span>' : '') +
    '<div class="ct">' + LOGO + '<span>AVI · Academia Virtual Internacional</span></div><small>' + L('Certificado de conclusão', 'Certificate of completion') + '</small>' +
    '<p class="cp">' + L('Certifica-se que', 'This certifies that') + '</p><b>' + esc(p.n) + '</b>' +
    '<p>' + L('concluiu o percurso', 'has completed the path') + ' <strong>' + esc(en() && p.c === C.id ? C.t[1] : (p.ct || T2(C.t))) + '</strong>' + L(', com ' + (p.x || NL) + ' exercícios práticos resolvidos e avaliação final de ' + p.s + '/' + p.t + '.', ', with ' + (p.x || NL) + ' practical exercises solved and a final assessment score of ' + p.s + '/' + p.t + '.') + '</p>' +
    '<div class="cf"><span>' + fmtDate(p.e || p.d) + '<br><em>' + L('Emitido pela AVI · Academia Virtual Internacional', 'Issued by AVI · International Virtual Academy') + '</em></span>' + (mode === 'pend' ? '' : '<span class="qrw" id="avqr" aria-hidden="true"></span>') + '<span>' + L('N.º ', 'No. ') + esc(p.id) + '</span></div>' +
    '<p class="cn">' + L('Certificado de conclusão de curso livre. Não confere grau académico.', 'Certificate of completion of a non-degree course. It does not confer an academic degree.') + (mode === 'pend' ? '' : ' ' + L('Verifique a autenticidade lendo o código QR.', 'Check its authenticity by scanning the QR code.')) + '</p></div>';
}
var verCache = {};
function scrCert() {
  if (S.cert) {
    var v = verCache[S.cert];
    if (!v) { CERT.verify(S.cert).then(function (r) { verCache[S.cert] = r; if (S.scr === 'cert') draw(); }); return '<div class="avh"><h4>' + L('Certificado', 'Certificate') + '</h4><p>' + L('A verificar a assinatura…', 'Checking the signature…') + '</p></div>'; }
    if (v.ok) {
      setTimeout(function () { drawQR(S.cert); }, 0);
      return '<div class="avh"><h4>' + L('O seu certificado', 'Your certificate') + '</h4><p>' + (v.test ? L('Este certificado foi assinado com a chave de teste da AVI: serve para experimentar o processo e não tem valor.', 'This certificate was signed with AVI’s test key: it is for trying out the process and has no value.') : L('Assinatura digital verificada. Qualquer pessoa pode confirmar a autenticidade pelo código QR ou pela página de verificação.', 'Digital signature verified. Anyone can confirm it is authentic with the QR code or the verification page.')) + '</p></div>' +
        certCard(v.p, v.test ? 'test' : 'ok') +
        '<div class="avea"><button type="button" class="avb" data-print="1">' + L('Imprimir ou guardar em PDF', 'Print or save as PDF') + '</button><a class="avb avb2" href="#verificar=' + esc(CERT.clean(S.cert)) + '">' + L('Abrir a verificação', 'Open the verification') + '</a><button type="button" class="avx" data-copy="' + esc(CERT.verifyUrl(S.cert)) + '">' + L('Copiar link de verificação', 'Copy verification link') + '</button></div>' +
        '<p class="avtn"><button type="button" class="avx" data-forget="1">' + L('Retirar este certificado deste aparelho', 'Remove this certificate from this device') + '</button></p>';
    }
    S.cert = ''; save();
  }
  if (!eligible()) return '<div class="avh"><h4>' + L('Certificado', 'Certificate') + '</h4><p>' + L('O certificado fica disponível quando concluir as aulas, resolver os exercícios e passar na avaliação final.', 'The certificate becomes available when you complete the lessons, solve the exercises and pass the final assessment.') + '</p></div>' + checklist() +
    '<button type="button" class="avb" data-av="' + (nDone() < NL ? 'course' : 'quiz') + '">' + (nDone() < NL ? L('Ir para as aulas', 'Go to the lessons') : L('Fazer a avaliação', 'Take the assessment')) + '</button>';
  if (!S.req) {
    return '<div class="avh"><h4>' + L('Pedir o certificado', 'Request the certificate') + '</h4><p>' + L('Parabéns: cumpriu todos os requisitos. Escreva o nome completo como quer que apareça no certificado.', 'Congratulations: you met every requirement. Type your full name as you want it to appear on the certificate.') + '</p></div>' + checklist() +
      '<form class="avcn" data-req="1"><label for="avnm">' + L('Nome completo', 'Full name') + '</label><input id="avnm" maxlength="60" autocomplete="name" required value="' + esc(S.name) + '" placeholder="' + L('Ex.: Ana Maria Ngola', 'E.g. Ana Maria Ngola') + '">' +
      '<label class="avchk"><input type="checkbox" required> ' + L('Confirmo que o nome está correto. Depois de emitido, o certificado não pode ser alterado.', 'I confirm the name is correct. Once issued, the certificate cannot be changed.') + '</label><button type="submit" class="avb">' + L('Gerar pedido de certificado', 'Create certificate request') + '</button></form>';
  }
  var rq; try { rq = CERT.parseRequest(S.req); } catch (e) { S.req = ''; save(); return scrCert(); }
  var wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(L('Olá, AVI. Concluí o percurso ', 'Hello, AVI. I completed the path ') + T2(C.t) + L(' e peço a emissão do meu certificado.\n\nCódigo do pedido:\n', ' and I request my certificate.\n\nRequest code:\n') + S.req);
  return '<div class="avh"><h4>' + L('Pedido de certificado', 'Certificate request') + '</h4><p>' + L('O certificado é assinado digitalmente pela AVI. Siga os três passos:', 'The certificate is digitally signed by AVI. Follow the three steps:') + '</p></div>' +
    '<ol class="avstp"><li><b>' + L('Envie o pedido à AVI', 'Send the request to AVI') + '</b><span>' + L('O botão abre o WhatsApp com o código do pedido já escrito. Também pode copiá-lo.', 'The button opens WhatsApp with the request code already written. You can also copy it.') + '</span><div class="avea"><a class="avb" href="' + wa + '" target="_blank" rel="noopener noreferrer">' + L('Enviar pedido pelo WhatsApp', 'Send request on WhatsApp') + '</a><button type="button" class="avx" data-copy="' + esc(S.req) + '">' + L('Copiar código do pedido', 'Copy request code') + '</button></div><code class="avrq">' + esc(S.req) + '</code></li>' +
    '<li><b>' + L('A AVI confirma e assina', 'AVI checks and signs') + '</b><span>' + L('A equipa confere o pedido e devolve-lhe, pelo WhatsApp, o código do certificado (começa por AVI1.).', 'The team checks the request and sends you back, on WhatsApp, the certificate code (it starts with AVI1.).') + '</span></li>' +
    '<li><b>' + L('Cole aqui o código recebido', 'Paste the code you received here') + '</b><form class="avcn avcw" data-cin="1"><label for="avcin" class="sr">' + L('Código do certificado', 'Certificate code') + '</label><textarea id="avcin" rows="3" spellcheck="false" placeholder="AVI1.…"></textarea><button type="submit" class="avb">' + L('Guardar certificado', 'Save certificate') + '</button><p class="avqw" id="avcerr" role="alert"></p></form></li></ol>' +
    '<p class="avtn">' + L('Pré-visualização (ainda sem validade):', 'Preview (not valid yet):') + '</p>' + certCard(rq, 'pend') +
    '<p class="avtn"><button type="button" class="avx" data-newreq="1">' + L('Corrigir o nome e fazer novo pedido', 'Correct the name and make a new request') + '</button></p>';
}
var qrLoading = null;
function loadQR() {
  if (window.qrcode) return Promise.resolve();
  if (!qrLoading) qrLoading = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'js/qr.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  return qrLoading;
}
function qrSvg(text) {
  var q = window.qrcode(0, 'M'); q.addData(text); q.make();
  var n = q.getModuleCount(), d = '';
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
  return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="QR"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#0A1F44"/></svg>';
}
function drawQR(code, id) {
  loadQR().then(function () { var el = document.getElementById(id || 'avqr'); if (el) el.innerHTML = qrSvg(CERT.verifyUrl(code)); }).catch(function () {});
}

var lastScr = null;
function draw(focus) {
  var m = document.getElementById('avd'); if (!m) return;
  var body = { cat: scrCat, course: scrCourse, lesson: scrLesson, quiz: scrQuiz, cert: scrCert }[S.scr]();
  m.innerHTML = '<div class="avtop">' + LOGO + '<span class="avdm">' + L('Pré-lançamento', 'Pre-launch') + '</span><label class="avsw"><input type="checkbox" data-sav="1"' + (S.sav ? ' checked' : '') + '><i aria-hidden="true"></i><span>' + L('Poupança de dados', 'Data saver') + '</span></label></div><div class="avbd">' + nav() + '<div class="avmn">' + body + '</div></div>';
  if (S.scr === 'lesson') initEditor();
  if (focus) { var t = m.querySelector('.avmn h4'); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } }
  lastScr = S.scr;
}
function go(s, les) {
  S.scr = s; if (les != null) S.les = les; if (s !== 'quiz') { S.sub = false; S.ans = {}; }
  save(); draw(true);
  var m = document.getElementById('avd'); if (m) { var r = m.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight * .6) scrollBy({ top: r.top - 80, behavior: 'smooth' }); }
}

/* ---------------- editor ---------------- */
var escMode = false;
function edEl() { return document.getElementById('avcode'); }
function gutter() {
  var t = edEl(), g = document.querySelector('.edg'); if (!t || !g) return;
  var n = t.value.split('\n').length, s = '';
  for (var i = 1; i <= n; i++) s += i + '\n';
  g.textContent = s; g.scrollTop = t.scrollTop;
}
function initEditor() {
  var t = edEl(); if (!t) return;
  gutter();
  t.addEventListener('scroll', function () { var g = document.querySelector('.edg'); if (g) g.scrollTop = t.scrollTop; });
  t.addEventListener('input', function () { gutter(); var st = S.ex[S.les] || (S.ex[S.les] = {}); st.code = t.value; save(); });
  t.addEventListener('keydown', function (e) {
    var v = t.value, a = t.selectionStart, b = t.selectionEnd;
    if (e.key === 'Escape') { escMode = true; return; }
    if (e.key === 'Tab' && !escMode && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      var ls = v.lastIndexOf('\n', a - 1) + 1;
      if (e.shiftKey) {
        var le = v.indexOf('\n', b); if (le < 0) le = v.length;
        var block = v.slice(ls, le), out = block.replace(/^ {1,4}/gm, '');
        t.setRangeText(out, ls, le, 'select'); if (a === b) t.selectionStart = t.selectionEnd = Math.max(ls, a - (block.length - out.length));
      } else if (a !== b && v.slice(a, b).indexOf('\n') > -1) {
        var le2 = v.indexOf('\n', b - 1); if (le2 < 0) le2 = v.length;
        t.setRangeText(v.slice(ls, le2).replace(/^/gm, '    '), ls, le2, 'select');
      } else t.setRangeText('    ', a, b, 'end');
      t.dispatchEvent(new Event('input'));
      return;
    }
    escMode = false;
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runCode(); return; }
    if (e.key === 'Enter' && !e.shiftKey) {
      var ls2 = v.lastIndexOf('\n', a - 1) + 1, line = v.slice(ls2, a), ind = (/^ */.exec(line) || [''])[0];
      if (/:\s*(#.*)?$/.test(line)) ind += '    ';
      e.preventDefault(); t.setRangeText('\n' + ind, a, b, 'end'); t.dispatchEvent(new Event('input'));
    }
  });
}
function outBox(html) { var o = document.getElementById('avout'); if (o) o.innerHTML = html; }
function showRun(r) {
  var h = '<div class="avrun"><b>' + L('Resultado', 'Output') + '</b><pre>' + (r.out ? esc(r.out.replace(/\n$/, '')) : '<i>' + L('(o programa não mostrou nada)', '(the program showed nothing)') + '</i>') + '</pre>';
  if (r.error) { var e = errText(r.error); h += '<div class="averr"><b>' + esc(e.h) + '</b><span>' + esc(e.d) + '</span></div>'; }
  return h + '</div>';
}
function runCode() {
  var x = C.L[S.les].x, t = edEl(); if (!t) return;
  var r = exec1(t.value, tests(x)[0]);
  outBox(showRun(r));
}
function check() {
  var i = S.les, x = C.L[i].x, t = edEl(); if (!t) return;
  var code = t.value, ts = tests(x), res = [], allOk = true;
  ts.forEach(function (tc) {
    var got = exec1(code, tc), exp = PY.run((tc.pre ? tc.pre + '\n' : '') + x.sol + (tc.post ? '\n' + tc.post : ''));
    var ok = !got.error && norm(got.out) === norm(exp.out);
    if (!ok) allOk = false;
    res.push({ tc: tc, got: got, exp: exp, ok: ok });
  });
  var st = S.ex[i] || (S.ex[i] = {}); st.code = code;
  var h;
  if (allOk) {
    var first = !st.ok; st.ok = 1;
    h = '<div class="avsr ok" role="status"><b>✓ ' + L('Exercício resolvido!', 'Exercise solved!') + '</b> ' + L('O programa deu o resultado certo em todos os ' + ts.length + ' testes.', 'The program gave the right result in all ' + ts.length + ' tests.') + '</div>';
    save(); draw(); outBox(h + resultsList(res));
    if (first) { var nb = document.querySelector('.avnext'); if (nb) nb.focus({ preventScroll: false }); }
    return;
  }
  st.tries = (st.tries || 0) + 1;
  // feedback inteligente
  var tip = '', f = res.find(function (r) { return !r.ok; });
  var vars = (x.v || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  if (res[0].ok && vars.some(function (v) { return new RegExp('^\\s*' + v + '\\s*=[^=]', 'm').test(code); })) tip = L('O programa só dá certo com os valores do exemplo porque o seu código dá valores a ' + vars.join(' e ') + '. Apague essas linhas: o AVI testa com outros valores.', 'The program only works with the example values because your code assigns ' + vars.join(' and ') + '. Delete those lines: AVI tests with other values.');
  else if (f.got.error) tip = '';
  else if (!norm(f.got.out)) tip = L('O programa não mostrou nada. Falta usar print?', 'The program showed nothing. Are you missing print?');
  else if (/\bNone\b/.test(f.got.out) && x.post) tip = L('Apareceu None: a função tem de devolver o resultado com return (e não apenas mostrá-lo com print).', 'None appeared: the function must give the result back with return (not just show it with print).');
  else if (loose(f.got.out) === loose(f.exp.out)) tip = L('Quase! O resultado só difere em espaços, maiúsculas ou acentos. Compare com atenção.', 'Almost! The result only differs in spaces, capitals or accents. Compare carefully.');
  save();
  var nOk = res.filter(function (r) { return r.ok; }).length;
  h = '<div class="avsr no" role="status"><b>' + nOk + ' / ' + ts.length + '</b> ' + L('testes certos. Veja abaixo onde falhou.', 'tests passed. See below where it failed.') + '</div>' + (tip ? '<p class="avtip">' + esc(tip) + '</p>' : '');
  if (st.tries === 2) { draw(); }
  outBox(h + resultsList(res));
}
function resultsList(res) {
  return '<ol class="avtl">' + res.map(function (r, k) {
    var h = '<li class="' + (r.ok ? 'ok' : 'no') + '"><span>' + (r.ok ? '✓' : '✗') + ' ' + L('Teste ', 'Test ') + (k + 1) + (varsLine(r.tc) ? ' · <code>' + esc(varsLine(r.tc)) + '</code>' : '') + '</span>';
    if (!r.ok) {
      if (r.got.error) { var e = errText(r.got.error); h += '<div class="averr"><b>' + esc(e.h) + '</b><span>' + esc(e.d) + '</span></div>'; }
      else h += '<div class="avcmp"><div><small>' + L('Esperado', 'Expected') + '</small><pre>' + esc(norm(r.exp.out)) + '</pre></div><div><small>' + L('O seu programa', 'Your program') + '</small><pre>' + (norm(r.got.out) ? esc(norm(r.got.out)) : '<i>' + L('(nada)', '(nothing)') + '</i>') + '</pre></div></div>';
    }
    return h + '</li>';
  }).join('') + '</ol>';
}

/* ---------------- diálogo próprio (o visualizador bloqueia confirm/alert) ---------------- */
function dlg(msg, okLabel, cb) {
  var prev = document.activeElement, o = document.createElement('div');
  o.className = 'avdlg'; o.innerHTML = '<div class="avdlgb" role="alertdialog" aria-modal="true" aria-labelledby="avdlgm"><p id="avdlgm">' + esc(msg) + '</p><div class="avea">' + (cb ? '<button type="button" class="avb" data-dok="1">' + esc(okLabel) + '</button><button type="button" class="avx" data-dno="1">' + L('Cancelar', 'Cancel') + '</button>' : '<button type="button" class="avb" data-dno="1">OK</button>') + '</div></div>';
  document.body.appendChild(o);
  function close() { o.remove(); document.removeEventListener('keydown', key, true); if (prev && prev.focus) prev.focus(); }
  function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } if (e.key === 'Tab') { var bs = o.querySelectorAll('button'), f = bs[0], l = bs[bs.length - 1]; if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus(); } else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus(); } } }
  document.addEventListener('keydown', key, true);
  o.addEventListener('click', function (e) { if (e.target.closest('[data-dok]')) { close(); cb(); } else if (e.target.closest('[data-dno]') || e.target === o) close(); });
  o.querySelector('button').focus();
}
var framed = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();

/* ---------------- eventos ---------------- */
function toast(msg) {
  var t = document.getElementById('avtoast');
  if (!t) { t = document.createElement('div'); t.id = 'avtoast'; t.className = 'avtoast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2600);
}
function copy(txt) {
  function fallback() { var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); toast(ok ? L('Copiado.', 'Copied.') : L('Não foi possível copiar: selecione o texto e copie manualmente.', 'Could not copy: select the text and copy it manually.')); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast(L('Copiado.', 'Copied.')); }, fallback); else fallback();
}
SEC.addEventListener('click', function (e) {
  var b = e.target.closest('[data-av]'); if (b) { go(b.getAttribute('data-av')); return; }
  b = e.target.closest('[data-les]'); if (b) { go('lesson', +b.getAttribute('data-les')); return; }
  b = e.target.closest('[data-done]'); if (b) { var i = +b.getAttribute('data-done'); S.done[i] = 1; save(); if (i < NL - 1) go('lesson', i + 1); else go('quiz'); return; }
  b = e.target.closest('[data-retry]'); if (b) { S.sub = false; S.ans = {}; draw(true); return; }
  if (e.target.closest('[data-run]')) { runCode(); return; }
  if (e.target.closest('[data-chk]')) { check(); return; }
  if (e.target.closest('[data-hint]')) { outBox('<p class="avtip"><b>' + L('Dica: ', 'Hint: ') + '</b>' + esc(T2(C.L[S.les].x.dica)) + '</p>'); return; }
  if (e.target.closest('[data-sol]')) { outBox('<div class="avrun"><b>' + L('Uma solução possível', 'One possible solution') + '</b><pre>' + esc(C.L[S.les].x.sol) + '</pre><p class="avtn">' + L('Leia-a, perceba cada linha e depois escreva-a à sua maneira no editor. Há sempre mais do que uma forma certa.', 'Read it, understand each line, then write it your own way in the editor. There is always more than one right way.') + '</p></div>'); return; }
  if (e.target.closest('[data-rst]')) { var t = edEl(); if (t) dlg(L('Apagar o seu código e voltar ao início do exercício?', 'Delete your code and go back to the start of the exercise?'), L('Recomeçar', 'Start over'), function () { var t3 = edEl(); t3.value = C.L[S.les].x.st; t3.dispatchEvent(new Event('input')); outBox(''); t3.focus(); }); return; }
  b = e.target.closest('[data-try]'); if (b) { { var r = PY.run(b.getAttribute('data-try')); outBox('<div class="avrun"><b>' + L('Exemplo executado', 'Example run') + '</b><pre class="avsrc">' + esc(b.getAttribute('data-try')) + '</pre><b>' + L('Resultado', 'Output') + '</b><pre>' + esc((r.out || '').replace(/\n$/, '')) + '</pre>' + (r.error ? '<div class="averr"><b>' + esc(errText(r.error).h) + '</b></div>' : '') + '</div>'); var o = document.getElementById('avout'); if (o) o.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } return; }
  if (e.target.closest('[data-reset]')) { dlg(L('Apagar todo o progresso guardado neste aparelho (aulas, exercícios, avaliação e certificado)?', 'Delete all progress saved on this device (lessons, exercises, assessment and certificate)?'), L('Apagar', 'Delete'), function () { resetAll(); S.scr = 'cat'; draw(true); toast(L('Progresso apagado.', 'Progress deleted.')); }); return; }
  b = e.target.closest('[data-copy]'); if (b) { copy(b.getAttribute('data-copy')); return; }
  if (e.target.closest('[data-print]')) { if (framed) { dlg(L('A impressão fica disponível quando a AVI é aberta no seu endereço próprio. Aqui pode copiar o link de verificação e guardar o código do certificado.', 'Printing is available when AVI is opened at its own address. Here you can copy the verification link and keep the certificate code.')); return; } document.body.classList.add('pcert'); setTimeout(function () { try { window.print(); } catch (x) {} }, 50); return; }
  if (e.target.closest('[data-newreq]')) { dlg(L('Fazer um novo pedido? O código do pedido anterior deixa de ser usado.', 'Make a new request? The previous request code will no longer be used.'), L('Novo pedido', 'New request'), function () { S.req = ''; save(); draw(true); }); return; }
  if (e.target.closest('[data-forget]')) { dlg(L('Retirar o certificado deste aparelho? Guarde antes o código ou o PDF: só a AVI o pode reenviar.', 'Remove the certificate from this device? Keep the code or the PDF first: only AVI can send it again.'), L('Retirar', 'Remove'), function () { S.cert = ''; save(); draw(true); }); return; }
});
addEventListener('afterprint', function () { document.body.classList.remove('pcert'); });
SEC.addEventListener('change', function (e) {
  var t = e.target;
  if (t.matches('[data-sav]')) { S.sav = t.checked; save(); draw(); return; }
  if (t.type === 'radio' && t.name && t.name[0] === 'q') S.ans[+t.name.slice(1)] = +t.value;
});
SEC.addEventListener('input', function (e) { if (e.target.id === 'avnm') { S.name = e.target.value.slice(0, 60); save(); } });
SEC.addEventListener('submit', function (e) {
  var f = e.target;
  if (f.matches('[data-tf]')) {
    e.preventDefault(); var i = f.querySelector('input'), q = i.value.trim(); if (!q) return;
    var a = ask(q); S.chat.push({ u: 1, t: q }, { t: a.t, r: a.r, wa: a.wa, q: q }); if (S.chat.length > 8) S.chat = S.chat.slice(-8);
    var tm = SEC.querySelector('.avtu'); if (tm) { var nt = document.createElement('div'); nt.innerHTML = tutor(); tm.replaceWith(nt.firstChild); }
    var n = document.getElementById('avq'); if (n) n.focus({ preventScroll: true });
    var box = SEC.querySelector('.avtm'); if (box) box.scrollTop = box.scrollHeight; return;
  }
  if (f.matches('[data-qf]')) {
    e.preventDefault();
    if (Object.keys(S.ans).length < NQ) { var w = SEC.querySelector('.avqw'); if (!w) { w = document.createElement('p'); w.className = 'avqw'; w.setAttribute('role', 'alert'); f.appendChild(w); } w.textContent = L('Responda a todas as perguntas antes de entregar.', 'Answer every question before submitting.'); return; }
    S.sub = true; S.best = Math.max(S.best, score()); save(); draw(true); return;
  }
  if (f.matches('[data-req]')) {
    e.preventDefault();
    var nm = (f.querySelector('#avnm').value || '').replace(/\s+/g, ' ').trim();
    if (nm.length < 3 || nm.split(' ').length < 2 || /[<>{}\[\]0-9@#$%^*=_|\\]/.test(nm)) { dlg(L('Escreva o nome completo (pelo menos nome e apelido), sem números nem símbolos.', 'Type your full name (at least first and last name), without numbers or symbols.')); return; }
    S.name = nm;
    S.req = CERT.makeRequest({ id: CERT.newId(), n: nm, c: C.id, ct: C.t[0], s: S.best, t: NQ, x: nEx(), d: angolaDate() });
    save(); draw(true); return;
  }
  if (f.matches('[data-cin]')) {
    e.preventDefault();
    var code = CERT.clean(f.querySelector('#avcin').value), er = document.getElementById('avcerr');
    CERT.verify(code).then(function (r) {
      if (!r.ok) { er.textContent = r.reason === 'formato' ? L('O código está incompleto. Copie-o todo, desde «AVI1.» até ao fim.', 'The code is incomplete. Copy all of it, from “AVI1.” to the end.') : r.reason === 'navegador' ? L('Este navegador não consegue verificar assinaturas. Atualize-o ou use outro.', 'This browser cannot verify signatures. Update it or use another one.') : L('Este código não tem uma assinatura válida da AVI. Confirme que o copiou sem alterações.', 'This code does not have a valid AVI signature. Check that you copied it unchanged.'); return; }
      var rq = null; try { rq = CERT.parseRequest(S.req); } catch (x) {}
      var keep = function () { S.cert = code; verCache[code] = r; save(); draw(true); toast(L('Certificado guardado neste aparelho.', 'Certificate saved on this device.')); };
      if (rq && r.p.id !== rq.id) dlg(L('Este certificado tem outro número (' + r.p.id + ') e está em nome de ' + r.p.n + '. Guardar mesmo assim?', 'This certificate has another number (' + r.p.id + ') and is in the name of ' + r.p.n + '. Save it anyway?'), L('Guardar', 'Save'), keep); else keep();
    });
  }
});

/* ---------------- página de verificação ---------------- */
function verPage(code) {
  return '<div class="ch avch"><div class="w"><span class="avst">AVI · ' + L('Verificação', 'Verification') + '</span><h1>' + L('Verificar um certificado da AVI.', 'Verify an AVI certificate.') + '</h1><p class="t">' + L('Cada certificado tem uma assinatura digital da AVI. Se alguma letra for alterada, a verificação falha. A verificação acontece neste aparelho: nada é enviado.', 'Every certificate carries an AVI digital signature. If any letter is changed, the check fails. The check happens on this device: nothing is sent.') + '</p></div></div>' +
    '<div class="w avw"><form class="avvf" data-vf="1"><label for="avvc">' + L('Código do certificado ou link de verificação', 'Certificate code or verification link') + '</label><textarea id="avvc" rows="3" spellcheck="false" placeholder="AVI1.…">' + esc(code || '') + '</textarea><button type="submit" class="btn">' + L('Verificar', 'Verify') + '</button></form><div id="avvr" aria-live="polite"></div>' +
    '<p class="avrn"><a href="#avi">← ' + L('Voltar à AVI', 'Back to AVI') + '</a></p></div>';
}
function verResult(r) {
  var box = document.getElementById('avvr'); if (!box) return;
  if (!r.ok) {
    var why = { formato: L('O código está incompleto ou mal copiado.', 'The code is incomplete or badly copied.'), chave: L('O certificado não foi assinado por nenhuma chave conhecida da AVI.', 'The certificate was not signed by any known AVI key.'), assinatura: L('A assinatura não corresponde aos dados: o certificado foi alterado ou não foi emitido pela AVI.', 'The signature does not match the data: the certificate was altered or was not issued by AVI.'), navegador: L('Este navegador não consegue verificar assinaturas digitais. Use um navegador atualizado.', 'This browser cannot verify digital signatures. Use an up-to-date browser.') }[r.reason];
    box.innerHTML = '<div class="avvres no"><b>✗ ' + L('Certificado não válido', 'Certificate not valid') + '</b><p>' + esc(why) + '</p></div>'; return;
  }
  var p = r.p;
  box.innerHTML = '<div class="avvres ' + (r.test ? 'tst' : 'ok') + '"><b>' + (r.test ? '⚠ ' + L('Certificado de teste: assinatura válida, mas sem valor', 'Test certificate: valid signature, but no value') : '✓ ' + L('Certificado autêntico, emitido pela AVI', 'Authentic certificate, issued by AVI')) + '</b>' +
    '<dl><dt>' + L('Nome', 'Name') + '</dt><dd>' + esc(p.n) + '</dd><dt>' + L('Percurso', 'Path') + '</dt><dd>' + esc(en() && p.c === C.id ? C.t[1] : p.ct) + '</dd><dt>' + L('Resultado', 'Result') + '</dt><dd>' + L('Avaliação final ', 'Final assessment ') + p.s + '/' + p.t + (p.x ? ' · ' + p.x + L(' exercícios práticos', ' practical exercises') : '') + '</dd><dt>' + L('Data de emissão', 'Issue date') + '</dt><dd>' + fmtDate(p.e || p.d) + '</dd><dt>' + L('Número', 'Number') + '</dt><dd>' + esc(p.id) + '</dd></dl>' +
    '<p class="avtn">' + L('Certificado de conclusão de curso livre da AVI · Academia Virtual Internacional. Não confere grau académico.', 'Certificate of completion of a non-degree course of AVI · International Virtual Academy. It does not confer an academic degree.') + '</p></div>';
}
function showVer(code) {
  VER.innerHTML = verPage(code);
  if (code) CERT.verify(code).then(verResult);
}
if (VER) {
  VER.addEventListener('submit', function (e) { if (e.target.matches('[data-vf]')) { e.preventDefault(); var c = CERT.clean(document.getElementById('avvc').value); if (!c) return; history.replaceState(null, '', '#verificar=' + c); CERT.verify(c).then(verResult); } });
}

/* ---------------- página do caso de estudo ---------------- */
function page() {
  var wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(L('Olá, AVI. Tenho interesse em ser parceiro da Academia Virtual Internacional.', 'Hello, AVI. I am interested in partnering with the International Virtual Academy.'));
  var P = [[L('Percursos de grandes universidades', 'Paths from leading universities'), L('Cursos organizados em percursos, a partir de materiais que universidades publicam com licença aberta, sempre com atribuição e nos termos dessa licença.', 'Courses organised into paths, built from materials that universities publish under open licences, always with attribution and on the terms of that licence.')],
    [L('Em português, a pensar em Angola', 'In Portuguese, designed for Angola'), L('Aulas, resumos e exercícios em português, com exemplos do dia a dia angolano: do troco do táxi ao IVA de 14%.', 'Lessons, summaries and exercises in Portuguese, with examples from everyday life in Angola: from taxi change to 14% VAT.')],
    [L('Leve e sem depender da rede', 'Light, and no network needed'), L('Instala-se como aplicação, funciona sem ligação e tem modo de poupança de dados, porque os dados móveis custam dinheiro.', 'It installs as an app, works offline and has a data-saver mode, because mobile data costs money.')],
    [L('Tutor que responde com base nas aulas', 'A tutor grounded in the lessons'), L('O tutor responde a dúvidas a partir do conteúdo do curso e indica a aula de onde veio a resposta. Quando não sabe, diz que não sabe e encaminha para um professor.', 'The tutor answers questions from the course content and shows which lesson the answer came from. When it does not know, it says so and refers you to a teacher.')],
    [L('Certificado com assinatura digital', 'Digitally signed certificate'), L('Cada certificado leva uma assinatura digital da AVI e um código QR. Qualquer pessoa confirma se é autêntico, e uma letra alterada basta para a verificação falhar.', 'Every certificate carries an AVI digital signature and a QR code. Anyone can confirm it is authentic, and a single changed letter makes the check fail.')],
    [L('Gratuito para estudantes', 'Free for students'), L('Aberto e gratuito para quem estuda. Também é isto que as licenças abertas de muitos materiais exigem: uso não comercial.', 'Open and free for learners. This is also what the open licences of many materials require: non-commercial use.')]];
  var D = [[L('Python no próprio aparelho', 'Python on the device itself'), L('Um interpretador de Python próprio da AVI, com cerca de 30 KB, em vez dos 10 MB habituais. O código do estudante corre no telemóvel, mesmo sem Internet.', 'AVI’s own Python interpreter, about 30 KB instead of the usual 10 MB. Students’ code runs on the phone, even without Internet.')],
    [L('Correção na hora, com testes', 'Instant feedback, with tests'), L('Cada exercício é testado com vários conjuntos de valores, e os erros são explicados em português simples, com a linha onde aconteceram.', 'Each exercise is tested with several sets of values, and errors are explained in plain language, with the line where they happened.')],
    [L('Dados mínimos dos estudantes', 'Minimal student data'), L('O progresso fica no aparelho do estudante. Pede-se apenas o nome para o certificado, segundo a Lei n.º 22/11 de proteção de dados pessoais.', 'Progress stays on the student’s device. Only the name is asked for the certificate, in line with Angola’s Law 22/11 on personal data protection.')],
    [L('Acessível a todos', 'Accessible to everyone'), L('Navegação por teclado, leitores de ecrã e contraste adequado como requisito desde o início.', 'Keyboard navigation, screen readers and proper contrast as requirements from day one.')]];
  var R = [[L('Fase 1', 'Phase 1'), L('Conceito e primeiro curso', 'Concept and first course'), L('Em curso', 'In progress'), 1], [L('Fase 2', 'Phase 2'), L('Piloto com escolas e universidades parceiras', 'Pilot with partner schools and universities'), L('A seguir', 'Next'), 0], [L('Fase 3', 'Phase 3'), L('Lançamento aberto ao público', 'Public launch'), '', 0], [L('Fase 4', 'Phase 4'), L('Mais percursos e mais línguas', 'More paths and more languages'), '', 0]];
  return '<div class="ch avch"><div class="w">' +
    '<div class="avhero"><div><span class="avst">' + L('Versão de pré-lançamento', 'Pre-launch version') + '</span><h1>' + L('AVI, Academia Virtual Internacional.', 'AVI, International Virtual Academy.') + '</h1><p class="t">' + L('O conhecimento das melhores universidades do mundo, em português e pensado para Angola: aulas leves que funcionam sem Internet, exercícios corrigidos na hora e um certificado que qualquer pessoa pode verificar.', 'Knowledge from the world’s best universities, in Portuguese and designed for Angola: light lessons that work without Internet, instantly corrected exercises and a certificate anyone can verify.') + '</p>' +
    '<div class="pa2"><a class="btn" href="#avi-demo">' + L('Começar o curso de Python', 'Start the Python course') + '</a><a class="btn ol avol" href="#catalogo">' + L('Explorar o catálogo mundial', 'Explore the world catalogue') + '</a></div><p class="avpar"><a href="' + wa + '" target="_blank" rel="noopener noreferrer">' + L('Universidade ou empresa? Proponha uma parceria', 'University or company? Propose a partnership') + ' →</a></p></div>' + LOGOBIG + '</div></div></div>' +
    '<div class="w avw">' +
    '<section class="avs"><small>' + L('O desafio', 'The challenge') + '</small><h2>' + L('O conhecimento existe. Falta chegar bem a quem estuda em Angola.', 'The knowledge exists. It still has to reach learners in Angola properly.') + '</h2><ul class="avg4">' +
    [[L('Língua', 'Language'), L('Os melhores cursos abertos do mundo estão, quase todos, em inglês.', 'Almost all of the world’s best open courses are in English.')], [L('Dados móveis', 'Mobile data'), L('Aulas em vídeo pesam muito numa rede onde os dados se pagam.', 'Video lessons weigh a lot on a network where data is paid for.')], [L('Estudar sem apoio', 'Studying alone'), L('Quem estuda sozinho não tem a quem perguntar quando fica bloqueado.', 'People who study alone have no one to ask when they get stuck.')], [L('Provar o que se aprendeu', 'Proving what you learned'), L('Sem um certificado claro e verificável, o esforço fica difícil de mostrar.', 'Without a clear, verifiable certificate, the effort is hard to show.')]].map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul></section>' +
    '<section class="avs"><small>' + L('A solução', 'The solution') + '</small><h2>' + L('Seis princípios que definem a AVI.', 'Six principles that define AVI.') + '</h2><ol class="avg3">' + P.map(function (x, i) { return '<li><i>' + String(i + 1).padStart(2, '0') + '</i><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ol></section>' +
    '<section class="avs" id="avi-demo"><small>' + L('Primeiro curso · versão de pré-lançamento', 'First course · pre-launch version') + '</small><h2>' + L('Aprenda a programar em Python: ' + NL + ' aulas, exercícios corrigidos na hora e certificado verificável.', 'Learn to program in Python: ' + NL + ' lessons, instantly corrected exercises and a verifiable certificate.') + '</h2><p class="avsp">' + L('Conteúdo escrito pela equipa AVI. O código corre no seu aparelho, mesmo sem Internet, e o progresso fica guardado neste aparelho.', 'Content written by the AVI team. The code runs on your device, even without Internet, and your progress is saved on this device.') + '</p><div class="avd" id="avd"></div><p class="avinst" id="avinst"></p></section>' +
    '<section class="avs"><small>' + L('Como estamos a construir', 'How we are building it') + '</small><h2>' + L('Decisões de engenharia, não só de aparência.', 'Engineering decisions, not just looks.') + '</h2><ul class="avg4 avg4d">' + D.map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul></section>' +
    '<section class="avs"><small>' + L('Roteiro', 'Roadmap') + '</small><h2>' + L('Do conceito ao lançamento.', 'From concept to launch.') + '</h2><ol class="avrm">' + R.map(function (x) { return '<li' + (x[3] ? ' class="on"' : '') + '><small>' + x[0] + '</small><b>' + x[1] + '</b>' + (x[2] ? '<span>' + x[2] + '</span>' : '') + '</li>'; }).join('') + '</ol><p class="avrn">' + L('Ainda não há data de lançamento anunciada.', 'No launch date has been announced yet.') + '</p></section>' +
    '<section class="avs avpt"><div><small class="avey">' + L('Parcerias', 'Partnerships') + '</small><h2>' + L('Construa a AVI connosco.', 'Build AVI with us.') + '</h2><ul class="pts"><li>' + L('Universidades e institutos que queiram levar os seus conteúdos a mais estudantes.', 'Universities and institutes that want their content to reach more learners.') + '</li><li>' + L('Professores para traduzir, rever e acompanhar percursos.', 'Teachers to translate, review and support paths.') + '</li><li>' + L('Empresas e organizações que queiram apoiar estudantes, por exemplo com dados móveis.', 'Companies and organisations that want to support learners, for example with mobile data.') + '</li></ul></div>' +
    '<div class="avptc"><a class="btn" href="' + wa + '" target="_blank" rel="noopener noreferrer">' + L('Propor parceria no WhatsApp', 'Propose a partnership on WhatsApp') + '</a></div></section>' +
    '</div>';
}

/* ---------------- instalação (PWA) e estado da ligação ---------------- */
var deferred = null;
function instText() {
  var el = document.getElementById('avinst'); if (!el) return;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  if (standalone) { el.innerHTML = L('A AVI está instalada neste aparelho e funciona sem ligação.', 'AVI is installed on this device and works offline.'); return; }
  el.innerHTML = deferred ? '<button type="button" class="avb" data-inst="1">' + L('Instalar a AVI neste aparelho', 'Install AVI on this device') + '</button> ' + L('Depois de instalada, abre como uma aplicação e funciona sem Internet.', 'Once installed, it opens like an app and works without Internet.')
    : L('Para estudar sem Internet, instale a AVI: no Android (Chrome), menu ⋮ › Instalar aplicação; no iPhone (Safari), Partilhar › Adicionar ao ecrã principal.', 'To study without Internet, install AVI: on Android (Chrome), menu ⋮ › Install app; on iPhone (Safari), Share › Add to Home Screen.');
}
addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; instText(); var hb = document.getElementById('avhinst'); if (hb) hb.hidden = false; });
addEventListener('appinstalled', function () { deferred = null; instText(); var hb = document.getElementById('avhinst'); if (hb) hb.hidden = true; toast(L('AVI instalada.', 'AVI installed.')); });
document.addEventListener('click', function (e) {
  if (e.target.closest('[data-inst]') && deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; instText(); var hb = document.getElementById('avhinst'); if (hb) hb.hidden = true; }); }
});
function netBanner() {
  var b = document.getElementById('avnet');
  if (navigator.onLine === false) { if (!b) { b = document.createElement('div'); b.id = 'avnet'; b.className = 'avnet'; b.setAttribute('role', 'status'); document.body.appendChild(b); } b.textContent = L('Sem ligação à Internet: pode continuar a estudar. O progresso fica guardado neste aparelho.', 'No Internet connection: you can keep studying. Progress is saved on this device.'); }
  else if (b) b.remove();
}
addEventListener('online', netBanner); addEventListener('offline', netBanner);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  addEventListener('load', function () { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {} });
}

/* ---------------- encaminhamento ---------------- */
var built = '';
function route() {
  var h = decodeURIComponent((location.hash || '').slice(1));
  var k = en() ? 'en' : 'pt';
  document.querySelectorAll('.avhn a').forEach(function (x) { var t = x.getAttribute('href').slice(1); if ((t === 'catalogo' && /^catalogo/.test(h)) || (t === 'pesquisa' && /^pesquisa/.test(h)) || (t === 'verificar' && /^verificar/.test(h)) || (t === 'avi-demo' && !/^(catalogo|pesquisa|verificar)/.test(h))) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  if (/^pesquisa/.test(h) && PQS && window.AVIPQ) {
    SEC.classList.remove('on'); if (VER) VER.classList.remove('on'); if (CATS) CATS.classList.remove('on'); PQS.classList.add('on');
    AVIPQ.show(PQS); return;
  }
  if (PQS) PQS.classList.remove('on');
  if (/^catalogo/.test(h) && CATS && window.AVICAT) {
    SEC.classList.remove('on'); if (VER) VER.classList.remove('on'); if (PQS) PQS.classList.remove('on'); CATS.classList.add('on');
    AVICAT.show(CATS, h.indexOf('=') > -1 ? h.slice(h.indexOf('=') + 1) : ''); return;
  }
  if (CATS) CATS.classList.remove('on');
  if (/^verificar/.test(h) && VER) {
    SEC.classList.remove('on'); VER.classList.add('on');
    showVer(h.indexOf('=') > -1 ? h.slice(h.indexOf('=') + 1) : '');
    scrollTo(0, 0); return;
  }
  if (VER) VER.classList.remove('on');
  SEC.classList.add('on');
  if (built !== k) { SEC.innerHTML = page(); built = k; draw(); instText(); }
  if (h === 'avi-demo' || h === 'curso') { var d = document.getElementById('avi-demo'); if (d) setTimeout(function () { d.scrollIntoView({ behavior: 'instant', block: 'start' }); scrollBy(0, -80); }, 30); }
}
window.aviShow = route;
addEventListener('hashchange', route);
addEventListener('kxlang', function () { built = ''; if (window.AVICAT) AVICAT.reset(); if (window.AVIPQ) AVIPQ.reset(); route(); netBanner(); var hb = document.getElementById('avhinst'); if (hb) hb.textContent = L('Instalar', 'Install'); });
route(); netBanner();
})();
