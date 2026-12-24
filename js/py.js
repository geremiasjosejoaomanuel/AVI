/* AVI · Python essencial — interpretador de Python para o navegador, próprio da AVI.
   Cobre o que o curso "Fundamentos de Programação" ensina: números, texto, listas, tuplos,
   dicionários, if/elif/else, for, while, funções, f-strings e as funções e métodos mais usados.
   Corre no próprio aparelho, sem ligação à Internet, com limite de passos contra ciclos infinitos. */
(function (root) {
'use strict';

/* ---------------- valores ---------------- */
class Fl { constructor(v) { this.v = v; } }            // float
class PyDict { constructor() { this.m = new Map(); } }
class Rng { constructor(a, b, s) { this.a = a; this.b = b; this.s = s; } }
class PyErr extends Error {
  constructor(type, msg, line) { super(type + ': ' + msg); this.type = type; this.pmsg = msg; this.line = line; }
}
class Sig { constructor(k, v) { this.k = k; this.v = v; } } // break / continue / return
const BREAK = new Sig('break'), CONTINUE = new Sig('continue');

function err(t, m) { return new PyErr(t, m); }
const isFl = x => x instanceof Fl;
const isInt = x => typeof x === 'number' || typeof x === 'boolean';
const isNum = x => isInt(x) || isFl(x);
function num(x) { return isFl(x) ? x.v : (x === true ? 1 : x === false ? 0 : x); }
function tup(a) { a.__t = true; return a; }
const isTup = x => Array.isArray(x) && x.__t === true;
const isList = x => Array.isArray(x) && !x.__t;

function tname(v) {
  if (v === null || v === undefined) return 'NoneType';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return 'int';
  if (isFl(v)) return 'float';
  if (typeof v === 'string') return 'str';
  if (isTup(v)) return 'tuple';
  if (Array.isArray(v)) return 'list';
  if (v instanceof PyDict) return 'dict';
  if (v instanceof Rng) return 'range';
  if (v.kind === 'fn') return 'function';
  if (v.kind === 'bi' || v.kind === 'bm') return 'builtin_function_or_method';
  return 'object';
}

function fmtFloat(v) {
  if (v !== v) return 'nan';
  if (v === Infinity) return 'inf';
  if (v === -Infinity) return '-inf';
  if (Number.isInteger(v) && Math.abs(v) < 1e16) return v.toFixed(1);
  const a = Math.abs(v);
  if (a >= 1e16 || (a < 1e-4 && a !== 0)) {
    let s = v.toExponential();           // 1.5e+16 / 1e-5
    let [m, e] = s.split('e');
    const sign = e[0] === '-' ? '-' : '+';
    e = e.replace(/^[+-]/, '');
    if (e.length < 2) e = '0' + e;
    return m + 'e' + sign + e;
  }
  return String(v);
}
function repr(v) {
  if (typeof v === 'string') {
    const q = (v.indexOf("'") > -1 && v.indexOf('"') < 0) ? '"' : "'";
    let s = v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\r/g, '\\r');
    if (q === "'") s = s.replace(/'/g, "\\'");
    return q + s + q;
  }
  return str(v);
}
function str(v) {
  if (v === null || v === undefined) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return String(v);
  if (isFl(v)) return fmtFloat(v.v);
  if (typeof v === 'string') return v;
  if (isTup(v)) return '(' + v.map(repr).join(', ') + (v.length === 1 ? ',' : '') + ')';
  if (Array.isArray(v)) return '[' + v.map(repr).join(', ') + ']';
  if (v instanceof PyDict) return '{' + [...v.m.values()].map(p => repr(p[0]) + ': ' + repr(p[1])).join(', ') + '}';
  if (v instanceof Rng) return 'range(' + v.a + ', ' + v.b + (v.s !== 1 ? ', ' + v.s : '') + ')';
  if (v.kind === 'fn') return '<function ' + v.name + '>';
  if (v.kind === 'bi') return v.cls ? "<class '" + v.name + "'>" : '<built-in function ' + v.name + '>';
  if (v.kind === 'bm') return '<built-in method ' + v.name + '>';
  return '<object>';
}

function dkey(k) {
  if (typeof k === 'string') return 's' + k;
  if (isNum(k)) return 'n' + num(k);
  if (k === null) return 'N';
  if (isTup(k)) return 't' + k.map(dkey).join('\u0001');
  throw err('TypeError', "unhashable type: '" + tname(k) + "'");
}

function truthy(v) {
  if (v === null || v === undefined || v === false || v === 0 || v === '') return false;
  if (isFl(v)) return v.v !== 0;
  if (Array.isArray(v)) return v.length > 0;
  if (v instanceof PyDict) return v.m.size > 0;
  if (v instanceof Rng) return rlen(v) > 0;
  return true;
}
function rlen(r) { const n = r.s > 0 ? Math.ceil((r.b - r.a) / r.s) : Math.ceil((r.a - r.b) / -r.s); return Math.max(0, n); }

function eq(a, b) {
  if (isNum(a) && isNum(b)) return num(a) === num(b);
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  if (a === null || b === null) return a === b;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (isTup(a) !== isTup(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!eq(a[i], b[i])) return false;
    return true;
  }
  if (a instanceof PyDict && b instanceof PyDict) {
    if (a.m.size !== b.m.size) return false;
    for (const [k, p] of a.m) { const q = b.m.get(k); if (!q || !eq(p[1], q[1])) return false; }
    return true;
  }
  return a === b;
}
function lt(a, b, op) {
  if (isNum(a) && isNum(b)) return num(a) < num(b);
  if (typeof a === 'string' && typeof b === 'string') return a < b;
  if (Array.isArray(a) && Array.isArray(b) && isTup(a) === isTup(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      if (!eq(a[i], b[i])) return lt(a[i], b[i], op);
    }
    return a.length < b.length;
  }
  throw err('TypeError', "'" + op + "' not supported between instances of '" + tname(a) + "' and '" + tname(b) + "'");
}

/* ---------------- analisador léxico ---------------- */
const KW = new Set(['and', 'or', 'not', 'if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'break', 'continue', 'pass', 'True', 'False', 'None', 'is', 'global', 'lambda', 'del', 'import', 'from', 'class', 'try', 'except', 'with', 'as', 'yield', 'raise', 'finally', 'assert', 'nonlocal']);
const OPS = ['**=', '//=', '>>=', '<<=', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '->', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';'];

function lex(src) {
  const T = [];
  const lines = src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
  const ind = [0];
  let depth = 0, i = 0, li = 0, cont = false;
  const push = (t, v, line) => T.push({ t, v, line });
  for (li = 0; li < lines.length; li++) {
    let L = lines[li], ln = li + 1;
    let p = 0;
    if (depth === 0 && !cont) {
      while (p < L.length && L[p] === ' ') p++;
      if (p === L.length || L[p] === '#') continue;          // linha vazia ou só comentário
      const cur = ind[ind.length - 1];
      if (p > cur) { ind.push(p); push('INDENT', p, ln); }
      else if (p < cur) {
        while (p < ind[ind.length - 1]) { ind.pop(); push('DEDENT', p, ln); }
        if (p !== ind[ind.length - 1]) throw new PyErr('IndentationError', 'unindent does not match any outer indentation level', ln);
      }
    }
    cont = false;
    while (p < L.length) {
      const c = L[p];
      if (c === ' ') { p++; continue; }
      if (c === '#') break;
      if (c === '\\' && p === L.length - 1) { cont = true; p++; break; }
      // números
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(L[p + 1] || ''))) {
        const m = /^(\d[\d_]*)?(\.\d*)?([eE][+-]?\d+)?/.exec(L.slice(p));
        const s = m[0].replace(/_/g, '');
        push('NUM', (m[2] || m[3]) ? new Fl(parseFloat(s)) : parseInt(s, 10), ln);
        p += m[0].length; continue;
      }
      // nomes, palavras-chave e prefixos de texto
      if (/[A-Za-z_\u00C0-\u024F]/.test(c)) {
        const m = /^[A-Za-z_\u00C0-\u024F][A-Za-z0-9_\u00C0-\u024F]*/.exec(L.slice(p))[0];
        const q = L[p + m.length];
        if ((q === '"' || q === "'") && /^[fFrRbBuU]{1,2}$/.test(m)) {
          p += m.length;
          const r = readStr(L, p, ln, m.toLowerCase().indexOf('r') > -1);
          p = r.p;
          push(m.toLowerCase().indexOf('f') > -1 ? 'FSTR' : 'STR', r.s, ln);
          continue;
        }
        push(KW.has(m) ? 'KW' : 'NAME', m, ln); p += m.length; continue;
      }
      if (c === '"' || c === "'") {
        // texto em várias linhas (""" ... """)
        if (L.substr(p, 3) === c + c + c) {
          let s = '', q3 = c + c + c, rest = L.slice(p + 3), k = rest.indexOf(q3);
          if (k > -1) { s = rest.slice(0, k); p = p + 3 + k + 3; push('STR', unesc(s), ln); continue; }
          s = rest + '\n'; let found = false;
          while (++li < lines.length) {
            const k2 = lines[li].indexOf(q3);
            if (k2 > -1) { s += lines[li].slice(0, k2); p = k2 + 3; found = true; break; }
            s += lines[li] + '\n';
          }
          if (!found) throw new PyErr('SyntaxError', 'unterminated triple-quoted string literal', ln);
          push('STR', unesc(s), ln);
          L = lines[li];              // continua a ler a linha onde o texto termina
          continue;
        }
        const r = readStr(L, p, ln, false); p = r.p; push('STR', r.s, ln); continue;
      }
      let op = null;
      for (const o of OPS) if (L.startsWith(o, p)) { op = o; break; }
      if (!op) {
        if (c === '!') throw new PyErr('SyntaxError', 'invalid syntax', ln);
        throw new PyErr('SyntaxError', "invalid character '" + c + "'", ln);
      }
      if (op === '(' || op === '[' || op === '{') depth++;
      if (op === ')' || op === ']' || op === '}') depth = Math.max(0, depth - 1);
      push('OP', op, ln); p += op.length;
    }
    if (depth === 0 && !cont) {
      if (T.length && T[T.length - 1].t !== 'NEWLINE' && T[T.length - 1].t !== 'INDENT' && T[T.length - 1].t !== 'DEDENT') push('NEWLINE', null, ln);
    }
  }
  if (depth > 0) throw new PyErr('SyntaxError', "'(' was never closed", lines.length);
  if (T.length && T[T.length - 1].t !== 'NEWLINE') push('NEWLINE', null, lines.length);
  while (ind.length > 1) { ind.pop(); push('DEDENT', 0, lines.length); }
  push('EOF', null, lines.length);
  return T;
}
function unesc(s) {
  return s.replace(/\\(n|t|r|\\|'|"|0|\n)/g, (m, c) => ({ n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', '0': '\0', '\n': '' })[c]);
}
function readStr(L, p, ln, raw) {
  const q = L[p]; let s = ''; p++;
  while (p < L.length && L[p] !== q) {
    if (L[p] === '\\' && p + 1 < L.length) { s += L[p] + L[p + 1]; p += 2; continue; }
    s += L[p++];
  }
  if (p >= L.length) throw new PyErr('SyntaxError', 'unterminated string literal', ln);
  return { s: raw ? s : unesc(s), p: p + 1 };
}

/* ---------------- analisador sintático ---------------- */
function parse(src) {
  const T = lex(src);
  let k = 0;
  const peek = () => T[k];
  const next = () => T[k++];
  const is = (t, v) => T[k].t === t && (v === undefined || T[k].v === v);
  const isOp = v => is('OP', v);
  const isKw = v => is('KW', v);
  function expect(t, v) {
    if (!is(t, v)) {
      const tk = T[k];
      if (v === ':' ) throw new PyErr('SyntaxError', "expected ':'", tk.line);
      if (t === 'INDENT') throw new PyErr('IndentationError', 'expected an indented block', tk.line);
      throw new PyErr('SyntaxError', 'invalid syntax', tk.line);
    }
    return next();
  }

  function block() {
    if (is('NEWLINE')) {
      next();
      expect('INDENT');
      const body = [];
      while (!is('DEDENT') && !is('EOF')) body.push(...statement());
      if (is('DEDENT')) next();
      return body;
    }
    return simpleLine(); // if x: y
  }
  function statement() {
    const t = peek();
    if (t.t === 'INDENT') throw new PyErr('IndentationError', 'unexpected indent', t.line);
    if (t.t === 'KW') {
      switch (t.v) {
        case 'if': return [ifStmt()];
        case 'while': { next(); const test = expr(); expect('OP', ':'); return [{ k: 'while', test, body: block(), line: t.line }]; }
        case 'for': {
          next(); const target = targetList(); expect('KW', 'in'); const it = exprList(); expect('OP', ':');
          return [{ k: 'for', target, iter: it, body: block(), line: t.line }];
        }
        case 'def': {
          next(); const name = expect('NAME').v; expect('OP', '(');
          const params = [];
          while (!isOp(')')) {
            let star = false;
            if (isOp('*')) { next(); star = true; }
            const pn = expect('NAME').v; let def = null;
            if (isOp(':')) { next(); expr(); }       // anotação de tipo (ignorada)
            if (isOp('=')) { next(); def = expr(); }
            params.push({ n: pn, d: def, star });
            if (!isOp(')')) expect('OP', ',');
          }
          next();
          if (isOp('->')) { next(); expr(); }
          expect('OP', ':');
          return [{ k: 'def', name, params, body: block(), line: t.line }];
        }
        case 'class': case 'try': case 'with': case 'import': case 'from': case 'lambda': case 'yield': case 'raise': case 'except': case 'finally': case 'nonlocal':
          throw new PyErr('SyntaxError', "'" + t.v + "' ainda não é suportado no Python essencial da AVI", t.line);
        case 'elif': case 'else':
          throw new PyErr('SyntaxError', 'invalid syntax', t.line);
      }
    }
    return simpleLine();
  }
  function ifStmt() {
    const t = next(); const test = expr(); expect('OP', ':');
    const body = block(); let orelse = [];
    if (isKw('elif')) orelse = [ifStmt()];
    else if (isKw('else')) { next(); expect('OP', ':'); orelse = block(); }
    return { k: 'if', test, body, orelse, line: t.line };
  }
  function simpleLine() {
    const out = [simple()];
    while (isOp(';')) { next(); if (is('NEWLINE')) break; out.push(simple()); }
    if (!is('NEWLINE') && !is('EOF')) throw new PyErr('SyntaxError', 'invalid syntax', peek().line);
    if (is('NEWLINE')) next();
    return out;
  }
  function simple() {
    const t = peek(), line = t.line;
    if (t.t === 'KW') {
      if (t.v === 'pass') { next(); return { k: 'pass', line }; }
      if (t.v === 'break') { next(); return { k: 'break', line }; }
      if (t.v === 'continue') { next(); return { k: 'continue', line }; }
      if (t.v === 'return') { next(); const v = (is('NEWLINE') || isOp(';')) ? null : exprList(); return { k: 'return', v, line }; }
      if (t.v === 'global') { next(); const names = [expect('NAME').v]; while (isOp(',')) { next(); names.push(expect('NAME').v); } return { k: 'global', names, line }; }
      if (t.v === 'del') { next(); const tg = exprList(); return { k: 'del', t: tg, line }; }
      if (t.v === 'assert') { next(); const test = expr(); let msg = null; if (isOp(',')) { next(); msg = expr(); } return { k: 'assert', test, msg, line }; }
    }
    const e = exprList();
    if (isOp('=')) {
      const targets = [e]; let v;
      while (isOp('=')) { next(); v = exprList(); if (isOp('=')) targets.push(v); }
      targets.forEach(x => checkTarget(x, line));
      return { k: 'assign', targets, v, line };
    }
    for (const op of ['+=', '-=', '*=', '/=', '//=', '%=', '**=']) {
      if (isOp(op)) { next(); checkTarget(e, line); return { k: 'aug', t: e, op: op.slice(0, -1), v: exprList(), line }; }
    }
    return { k: 'expr', e, line };
  }
  function checkTarget(e, line) {
    if (e.k === 'name' || e.k === 'idx' || e.k === 'attr') return;
    if (e.k === 'tuple' || e.k === 'list') { e.items.forEach(x => checkTarget(x, line)); return; }
    throw new PyErr('SyntaxError', 'cannot assign to ' + (e.k === 'call' ? 'function call' : 'literal') + " here. Maybe you meant '==' instead of '='?", line);
  }
  function targetList() {
    const first = postfix(atom());
    if (!isOp(',')) return first;
    const items = [first];
    while (isOp(',')) { next(); if (isKw('in')) break; items.push(postfix(atom())); }
    return { k: 'tuple', items };
  }
  function exprList() {
    const line = peek().line;
    const first = expr();
    if (!isOp(',')) return first;
    const items = [first];
    while (isOp(',')) {
      next();
      if (is('NEWLINE') || isOp('=') || isOp(')') || isOp(':') || is('EOF')) break;
      items.push(expr());
    }
    return { k: 'tuple', items, line };
  }
  function expr() {
    if (isKw('lambda')) {
      next(); const params = [];
      while (!isOp(':')) { params.push({ n: expect('NAME').v, d: null }); if (isOp(',')) next(); }
      next(); const body = expr();
      return { k: 'lambda', params, body };
    }
    const e = orExpr();
    if (isKw('if')) {
      // expressão condicional: a if cond else b
      const save = k; next();
      const c = orExpr();
      if (isKw('else')) { next(); return { k: 'ifexp', c, a: e, b: expr() }; }
      k = save;
    }
    return e;
  }
  function orExpr() { let a = andExpr(); while (isKw('or')) { next(); a = { k: 'or', a, b: andExpr() }; } return a; }
  function andExpr() { let a = notExpr(); while (isKw('and')) { next(); a = { k: 'and', a, b: notExpr() }; } return a; }
  function notExpr() { if (isKw('not')) { next(); return { k: 'not', a: notExpr() }; } return comparison(); }
  function comparison() {
    const first = arith(); const ops = [], rest = [];
    for (;;) {
      let op = null;
      if (isOp('<') || isOp('>') || isOp('==') || isOp('>=') || isOp('<=') || isOp('!=')) op = next().v;
      else if (isKw('in')) { next(); op = 'in'; }
      else if (isKw('not') && T[k + 1].t === 'KW' && T[k + 1].v === 'in') { next(); next(); op = 'not in'; }
      else if (isKw('is')) { next(); if (isKw('not')) { next(); op = 'is not'; } else op = 'is'; }
      else break;
      ops.push(op); rest.push(arith());
    }
    if (!ops.length) return first;
    return { k: 'cmp', first, ops, rest };
  }
  function arith() {
    let a = term();
    while (isOp('+') || isOp('-')) { const op = next().v; a = { k: 'bin', op, a, b: term(), line: T[k - 1].line }; }
    return a;
  }
  function term() {
    let a = unary();
    while (isOp('*') || isOp('/') || isOp('//') || isOp('%')) { const op = next().v; a = { k: 'bin', op, a, b: unary(), line: T[k - 1].line }; }
    return a;
  }
  function unary() {
    if (isOp('-')) { next(); return { k: 'neg', a: unary() }; }
    if (isOp('+')) { next(); return { k: 'pos', a: unary() }; }
    return power();
  }
  function power() {
    const a = postfix(atom());
    if (isOp('**')) { next(); return { k: 'bin', op: '**', a, b: unary() }; }
    return a;
  }
  function postfix(e) {
    for (;;) {
      if (isOp('(')) {
        const line = next().line; const args = [], kw = [];
        while (!isOp(')')) {
          if (isOp('*')) { next(); args.push({ k: 'star', a: expr() }); }
          else if (is('NAME') && T[k + 1].t === 'OP' && T[k + 1].v === '=') { const n = next().v; next(); kw.push([n, expr()]); }
          else {
            const a = expr();
            if (isKw('for')) { args.push(comp(a, 'gen')); }
            else args.push(a);
          }
          if (!isOp(')')) expect('OP', ',');
        }
        next();
        e = { k: 'call', f: e, args, kw, line };
      } else if (isOp('[')) {
        next();
        let a = null, b = null, c = null, sl = false;
        if (!isOp(':')) a = exprList();
        if (isOp(':')) {
          sl = true; next();
          if (!isOp(']') && !isOp(':')) b = expr();
          if (isOp(':')) { next(); if (!isOp(']')) c = expr(); }
        }
        expect('OP', ']');
        e = sl ? { k: 'slice', o: e, a, b, c } : { k: 'idx', o: e, i: a };
      } else if (isOp('.')) {
        next(); const n = expect('NAME').v; e = { k: 'attr', o: e, n };
      } else return e;
    }
  }
  function comp(elt, kind, val) {
    const gens = [];
    while (isKw('for')) {
      next(); const target = targetList(); expect('KW', 'in'); const it = orExpr(); const conds = [];
      while (isKw('if')) { next(); conds.push(orExprNoTernary()); }
      gens.push({ target, it, conds });
    }
    return { k: 'comp', kind, elt, val, gens };
  }
  function orExprNoTernary() { return orExpr(); }
  function atom() {
    const t = next();
    switch (t.t) {
      case 'NUM': return { k: 'const', v: t.v };
      case 'STR': case 'FSTR': {
        const parts = [t.t === 'FSTR' ? fstr(t.v, t.line) : { k: 'const', v: t.v }];
        while (is('STR') || is('FSTR')) { const u = next(); parts.push(u.t === 'FSTR' ? fstr(u.v, u.line) : { k: 'const', v: u.v }); }
        return parts.length === 1 ? parts[0] : { k: 'join', parts };
      }
      case 'NAME': return { k: 'name', n: t.v, line: t.line };
      case 'KW':
        if (t.v === 'True') return { k: 'const', v: true };
        if (t.v === 'False') return { k: 'const', v: false };
        if (t.v === 'None') return { k: 'const', v: null };
        break;
      case 'OP':
        if (t.v === '(') {
          if (isOp(')')) { next(); return { k: 'tuple', items: [] }; }
          const e = expr();
          if (isKw('for')) { const c = comp(e, 'gen'); expect('OP', ')'); return c; }
          if (isOp(')')) { next(); return e.k === 'tuple' ? { k: 'paren', e } : e; }
          const items = [e];
          while (isOp(',')) { next(); if (isOp(')')) break; items.push(expr()); }
          expect('OP', ')');
          return { k: 'tuple', items };
        }
        if (t.v === '[') {
          const items = [];
          if (!isOp(']')) {
            const first = expr();
            if (isKw('for')) { const c = comp(first, 'list'); expect('OP', ']'); return c; }
            items.push(first);
            while (isOp(',')) { next(); if (isOp(']')) break; items.push(expr()); }
          }
          expect('OP', ']');
          return { k: 'list', items };
        }
        if (t.v === '{') {
          const items = [];
          if (!isOp('}')) {
            const k0 = expr();
            if (isOp(':')) {
              next(); const v0 = expr();
              if (isKw('for')) { const c = comp(k0, 'dict', v0); expect('OP', '}'); return c; }
              items.push([k0, v0]);
              while (isOp(',')) { next(); if (isOp('}')) break; const kk = expr(); expect('OP', ':'); items.push([kk, expr()]); }
              expect('OP', '}');
              return { k: 'dict', items };
            }
            throw new PyErr('SyntaxError', 'os conjuntos (set) ainda não são suportados', t.line);
          }
          expect('OP', '}');
          return { k: 'dict', items };
        }
    }
    if (t.t === 'EOF' || t.t === 'NEWLINE') throw new PyErr('SyntaxError', 'invalid syntax', t.line);
    if (t.t === 'INDENT') throw new PyErr('IndentationError', 'unexpected indent', t.line);
    throw new PyErr('SyntaxError', 'invalid syntax', t.line);
  }
  function fstr(s, line) {
    const parts = []; let i = 0, lit = '';
    while (i < s.length) {
      const c = s[i];
      if (c === '{' && s[i + 1] === '{') { lit += '{'; i += 2; continue; }
      if (c === '}' && s[i + 1] === '}') { lit += '}'; i += 2; continue; }
      if (c === '{') {
        if (lit) { parts.push({ k: 'const', v: lit }); lit = ''; }
        let d = 0, j = i + 1, q = null;
        for (; j < s.length; j++) {
          const ch = s[j];
          if (q) { if (ch === q) q = null; continue; }
          if (ch === '"' || ch === "'") { q = ch; continue; }
          if (ch === '[' || ch === '(' || ch === '{') d++;
          else if (ch === ']' || ch === ')' || (ch === '}' && d > 0)) d--;
          else if (d === 0 && (ch === '}' || ch === ':' || ch === '!')) break;
        }
        const code = s.slice(i + 1, j);
        let conv = null, spec = '';
        if (s[j] === '!') { conv = s[j + 1]; j += 2; }
        if (s[j] === ':') { const e = s.indexOf('}', j); spec = s.slice(j + 1, e); j = e; }
        if (s[j] !== '}') throw new PyErr('SyntaxError', "f-string: expecting '}'", line);
        let selfDoc = false, c2 = code;
        if (/=\s*$/.test(code) && !/[=!<>]=\s*$/.test(code)) { selfDoc = true; c2 = code.replace(/=\s*$/, ''); }
        const sub = parse(c2.trim() || '_vazio_');
        const e = sub.length === 1 && sub[0].k === 'expr' ? sub[0].e : null;
        if (!e) throw new PyErr('SyntaxError', 'f-string: invalid expression', line);
        if (selfDoc) parts.push({ k: 'const', v: code });
        parts.push({ k: 'fmt', e, conv: conv || (selfDoc && !spec ? 'r' : null), spec });
        i = j + 1; continue;
      }
      if (c === '}') throw new PyErr('SyntaxError', "f-string: single '}' is not allowed", line);
      lit += c; i++;
    }
    if (lit) parts.push({ k: 'const', v: lit });
    return { k: 'join', parts };
  }
  const prog = [];
  while (!is('EOF')) {
    if (is('NEWLINE')) { next(); continue; }
    prog.push(...statement());
  }
  return prog;
}

/* ---------------- formatação (format spec) ---------------- */
function roundHalfEven(x, n) {
  // arredondamento como o Python (para metades exatas usa o par mais próximo)
  const f = Math.pow(10, n), y = x * f, r = Math.round(y);
  if (Math.abs(y - Math.trunc(y)) === 0.5 && Number.isFinite(y) && (x * f) === y) {
    const t = Math.trunc(y); return (t % 2 === 0 ? t : t + Math.sign(y)) / f;
  }
  return r / f;
}
function toFixedPy(x, n) {
  // igual ao Python: arredonda o valor binário exato, com metades exatas para o par
  if (!Number.isFinite(x)) return fmtFloat(x);
  const neg = x < 0 || (x === 0 && 1 / x < 0), ax = Math.abs(x);
  if (ax >= 1e21) return (neg ? '-' : '') + ax.toFixed(n);
  const full = ax.toFixed(Math.min(100, n + 60));
  let [ip, fp] = full.split('.'); fp = fp || '';
  const keep = fp.slice(0, n), rest = fp.slice(n);
  let up = false;
  if (rest[0] > '5') up = true;
  else if (rest[0] === '5') {
    if (/[1-9]/.test(rest.slice(1))) up = true;
    else { const last = (ip + keep).slice(-1); up = (+last) % 2 === 1; }
  }
  let digits = BigInt(ip + keep);
  if (up) digits += 1n;
  let ds = digits.toString();
  if (n > 0) { ds = ds.padStart(n + 1, '0'); ds = ds.slice(0, -n) + '.' + ds.slice(-n); }
  const r = (neg && /[1-9]/.test(ds) ? '-' : (neg ? '-' : '')) + ds;
  return r;
}
function groupThousands(s, sep) {
  const neg = s[0] === '-'; if (neg) s = s.slice(1);
  const [a, b] = s.split('.');
  const g = a.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return (neg ? '-' : '') + g + (b !== undefined ? '.' + b : '');
}
function format(v, spec) {
  if (!spec) return str(v);
  const m = /^(?:(.)?([<>^=]))?([+\- ])?(0)?(\d+)?([,_])?(?:\.(\d+))?([sdfFeE%gxXbo])?$/.exec(spec);
  if (!m) throw err('ValueError', "Invalid format specifier '" + spec + "'");
  let [, fill, align, sign, zero, width, group, prec, type] = m;
  let s;
  if (zero && !align) { fill = '0'; align = '='; }
  fill = fill || ' ';
  const numeric = isNum(v);
  if (type === 's' && numeric) throw err('ValueError', "Unknown format code 's' for object of type '" + tname(v) + "'");
  if (numeric) {
    let x = num(v);
    if (type === 'd') { if (isFl(v)) throw err('ValueError', "Unknown format code 'd' for object of type 'float'"); s = String(Math.abs(x)); }
    else if (type === 'f' || type === 'F') s = toFixedPy(Math.abs(x), prec === undefined ? 6 : +prec);
    else if (type === '%') s = toFixedPy(Math.abs(x) * 100, prec === undefined ? 6 : +prec) + '%';
    else if (type === 'e' || type === 'E') { s = Math.abs(x).toExponential(prec === undefined ? 6 : +prec).replace(/e([+-])(\d)$/, 'e$10$2'); if (type === 'E') s = s.toUpperCase(); }
    else if (type === 'x') s = Math.abs(x).toString(16);
    else if (type === 'X') s = Math.abs(x).toString(16).toUpperCase();
    else if (type === 'b') s = Math.abs(x).toString(2);
    else if (type === 'o') s = Math.abs(x).toString(8);
    else if (type === 'g' || prec !== undefined) { s = prec !== undefined ? String(parseFloat(Math.abs(x).toPrecision(+prec || 1))) : str(isFl(v) ? new Fl(Math.abs(x)) : Math.abs(x)); }
    else s = str(isFl(v) ? new Fl(Math.abs(x)) : Math.abs(x));
    if (group) s = groupThousands(s, group);
    const sg = x < 0 || (x === 0 && 1 / x < 0 && isFl(v)) ? '-' : (sign === '+' ? '+' : sign === ' ' ? ' ' : '');
    align = align || '>';
    if (width && align === '=') { const w = +width - sg.length; while (s.length < w) s = fill + s; return sg + s; }
    s = sg + s;
  } else {
    s = str(v);
    if (prec !== undefined) s = s.slice(0, +prec);
    align = align || '<';
  }
  if (width && s.length < +width) {
    const pad = +width - s.length;
    if (align === '<') s = s + fill.repeat(pad);
    else if (align === '>' || align === '=') s = fill.repeat(pad) + s;
    else if (align === '^') { const l = Math.floor(pad / 2); s = fill.repeat(l) + s + fill.repeat(pad - l); }
  }
  return s;
}
function strFormat(tpl, args, kw) {
  let auto = 0;
  return tpl.replace(/\{\{|\}\}|\{([^{}:!]*)(?:!([rs]))?(?::([^{}]*))?\}/g, (m, f, conv, spec) => {
    if (m === '{{') return '{';
    if (m === '}}') return '}';
    let v;
    if (f === '' || f === undefined) v = args[auto++];
    else if (/^\d+$/.test(f)) v = args[+f];
    else v = kw.get(f);
    if (v === undefined) throw err('IndexError', 'Replacement index ' + (f || auto - 1) + ' out of range for positional args tuple');
    if (conv === 'r') v = repr(v);
    return format(v, spec || '');
  });
}

/* ---------------- avaliador ---------------- */
function run(src, opts) {
  opts = opts || {};
  const MAXSTEPS = opts.maxSteps || 2000000;
  const MAXOUT = opts.maxOut || 20000;
  const out = [];
  let outLen = 0, steps = 0, depth = 0, curLine = 0;
  const stdin = (opts.stdin || []).slice();
  const G = new Map();
  const B = new Map();

  function write(s) {
    outLen += s.length;
    if (outLen > MAXOUT) throw new PyErr('OutputLimit', 'output too long', curLine);
    out.push(s);
  }
  function tick() { if (++steps > MAXSTEPS) throw new PyErr('TimeoutError', 'too many steps', curLine); }

  function iterate(v) {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') return Array.from(v);
    if (v instanceof Rng) {
      const a = [], n = rlen(v);
      if (n > MAXSTEPS) throw new PyErr('TimeoutError', 'too many steps', curLine);
      for (let i = 0; i < n; i++) a.push(v.a + i * v.s);
      return a;
    }
    if (v instanceof PyDict) return [...v.m.values()].map(p => p[0]);
    throw err('TypeError', "'" + tname(v) + "' object is not iterable");
  }
  function length(v) {
    if (typeof v === 'string' || Array.isArray(v)) return v.length;
    if (v instanceof PyDict) return v.m.size;
    if (v instanceof Rng) return rlen(v);
    throw err('TypeError', "object of type '" + tname(v) + "' has no len()");
  }
  function toIndex(i, n, what) {
    if (!isInt(i)) throw err('TypeError', what + ' indices must be integers or slices, not ' + tname(i));
    let j = num(i); if (j < 0) j += n;
    return j;
  }
  function getItem(o, i) {
    if (typeof o === 'string' || Array.isArray(o)) {
      const j = toIndex(i, o.length, typeof o === 'string' ? 'string' : isTup(o) ? 'tuple' : 'list');
      if (j < 0 || j >= o.length) throw err('IndexError', (typeof o === 'string' ? 'string' : isTup(o) ? 'tuple' : 'list') + ' index out of range');
      return o[j];
    }
    if (o instanceof PyDict) {
      const p = o.m.get(dkey(i));
      if (!p) throw err('KeyError', repr(i));
      return p[1];
    }
    if (o instanceof Rng) {
      const n = rlen(o), j = toIndex(i, n, 'range');
      if (j < 0 || j >= n) throw err('IndexError', 'range object index out of range');
      return o.a + j * o.s;
    }
    throw err('TypeError', "'" + tname(o) + "' object is not subscriptable");
  }
  function setItem(o, i, v) {
    if (isList(o)) {
      const j = toIndex(i, o.length, 'list');
      if (j < 0 || j >= o.length) throw err('IndexError', 'list assignment index out of range');
      o[j] = v; return;
    }
    if (o instanceof PyDict) { o.m.set(dkey(i), [i, v]); return; }
    if (typeof o === 'string') throw err('TypeError', "'str' object does not support item assignment");
    if (isTup(o)) throw err('TypeError', "'tuple' object does not support item assignment");
    throw err('TypeError', "'" + tname(o) + "' object does not support item assignment");
  }
  function sliceIdx(n, a, b, c) {
    const st = c === null ? 1 : num(c);
    if (st === 0) throw err('ValueError', 'slice step cannot be zero');
    const norm = (x, d) => {
      if (x === null) return d;
      let y = num(x); if (y < 0) y += n;
      if (st > 0) return Math.min(Math.max(y, 0), n);
      return Math.min(Math.max(y, -1), n - 1);
    };
    const s = norm(a, st > 0 ? 0 : n - 1), e = norm(b, st > 0 ? n : -1), r = [];
    if (st > 0) for (let i = s; i < e; i += st) r.push(i); else for (let i = s; i > e; i += st) r.push(i);
    return r;
  }
  function getSlice(o, a, b, c) {
    if (typeof o === 'string') { const ix = sliceIdx(o.length, a, b, c); return ix.map(i => o[i]).join(''); }
    if (Array.isArray(o)) { const ix = sliceIdx(o.length, a, b, c), r = ix.map(i => o[i]); return isTup(o) ? tup(r) : r; }
    throw err('TypeError', "'" + tname(o) + "' object is not subscriptable");
  }

  function binop(op, a, b) {
    if (op === '+') {
      if (isNum(a) && isNum(b)) return (isFl(a) || isFl(b)) ? new Fl(num(a) + num(b)) : num(a) + num(b);
      if (typeof a === 'string' && typeof b === 'string') return a + b;
      if (isList(a) && isList(b)) return a.concat(b);
      if (isTup(a) && isTup(b)) return tup(a.concat(b));
      if (typeof a === 'string') throw err('TypeError', 'can only concatenate str (not "' + tname(b) + '") to str');
      if (isList(a)) throw err('TypeError', 'can only concatenate list (not "' + tname(b) + '") to list');
      throw err('TypeError', "unsupported operand type(s) for +: '" + tname(a) + "' and '" + tname(b) + "'");
    }
    if (op === '*') {
      if (isNum(a) && isNum(b)) return (isFl(a) || isFl(b)) ? new Fl(num(a) * num(b)) : num(a) * num(b);
      let s = a, n = b;
      if (isInt(a) && (typeof b === 'string' || Array.isArray(b))) { s = b; n = a; }
      if ((typeof s === 'string' || Array.isArray(s)) && isInt(n)) {
        const c = Math.max(0, num(n));
        if (c * length(s) > 1e6) throw new PyErr('MemoryError', 'result too large', curLine);
        if (typeof s === 'string') return s.repeat(c);
        let r = []; for (let i = 0; i < c; i++) r = r.concat(s);
        return isTup(s) ? tup(r) : r;
      }
      if ((typeof s === 'string' || Array.isArray(s)) && isFl(n)) throw err('TypeError', "can't multiply sequence by non-int of type 'float'");
      throw err('TypeError', "unsupported operand type(s) for *: '" + tname(a) + "' and '" + tname(b) + "'");
    }
    if (!isNum(a) || !isNum(b)) {
      if (op === '%' && typeof a === 'string') return pctFormat(a, b);
      throw err('TypeError', "unsupported operand type(s) for " + op + ": '" + tname(a) + "' and '" + tname(b) + "'");
    }
    const x = num(a), y = num(b), F = isFl(a) || isFl(b);
    switch (op) {
      case '-': return F ? new Fl(x - y) : x - y;
      case '/':
        if (y === 0) throw err('ZeroDivisionError', 'division by zero');
        return new Fl(x / y);
      case '//':
        if (y === 0) throw err('ZeroDivisionError', F ? 'float floor division by zero' : 'integer division or modulo by zero');
        return F ? new Fl(Math.floor(x / y)) : Math.floor(x / y);
      case '%': {
        if (y === 0) throw err('ZeroDivisionError', F ? 'float modulo' : 'integer modulo by zero');
        const r = x - y * Math.floor(x / y);
        return F ? new Fl(r) : r;
      }
      case '**': {
        if (x === 0 && y < 0) throw err('ZeroDivisionError', '0.0 cannot be raised to a negative power');
        const r = Math.pow(x, y);
        return (F || y < 0) ? new Fl(r) : r;
      }
    }
  }
  function pctFormat(s, b) {
    const args = isTup(b) ? b.slice() : [b]; let i = 0;
    return s.replace(/%(-?\d*)(?:\.(\d+))?([sdfi%r])/g, (m, w, p, t) => {
      if (t === '%') return '%';
      const v = args[i++];
      let r = t === 's' ? str(v) : t === 'r' ? repr(v) : (t === 'd' || t === 'i') ? String(Math.trunc(num(v))) : toFixedPy(num(v), p === undefined ? 6 : +p);
      if (w) { const n = Math.abs(+w); r = +w < 0 ? r.padEnd(n) : r.padStart(n); }
      return r;
    });
  }
  function compare(op, a, b) {
    switch (op) {
      case '==': return eq(a, b);
      case '!=': return !eq(a, b);
      case '<': return lt(a, b, '<');
      case '>': return lt(b, a, '>');
      case '<=': return lt(a, b, '<=') || eq(a, b);
      case '>=': return lt(b, a, '>=') || eq(a, b);
      case 'in': return contains(b, a);
      case 'not in': return !contains(b, a);
      case 'is': return a === b || (a === null && b === null) || (isInt(a) && isInt(b) && a === b);
      case 'is not': return !(a === b || (a === null && b === null));
    }
  }
  function contains(c, x) {
    if (typeof c === 'string') {
      if (typeof x !== 'string') throw err('TypeError', "'in <string>' requires string as left operand, not " + tname(x));
      return c.indexOf(x) > -1;
    }
    if (Array.isArray(c)) return c.some(y => eq(y, x));
    if (c instanceof PyDict) return c.m.has(dkey(x));
    if (c instanceof Rng) { if (!isInt(x)) return false; const v = num(x), n = rlen(c); const j = (v - c.a) / c.s; return Number.isInteger(j) && j >= 0 && j < n; }
    throw err('TypeError', "argument of type '" + tname(c) + "' is not iterable");
  }

  function lookup(n, env) {
    if (env.loc && env.loc.has(n)) return env.loc.get(n);
    if (env.loc && env.locals && env.locals.has(n)) throw err('UnboundLocalError', "cannot access local variable '" + n + "' where it is not associated with a value");
    if (env.closure) { for (const c of env.closure) if (c.has(n)) return c.get(n); }
    if (G.has(n)) return G.get(n);
    if (B.has(n)) return B.get(n);
    throw err('NameError', "name '" + n + "' is not defined");
  }
  function assignName(n, v, env) {
    if (env.loc && !(env.globals && env.globals.has(n))) env.loc.set(n, v); else G.set(n, v);
  }
  function assign(t, v, env) {
    switch (t.k) {
      case 'name': assignName(t.n, v, env); return;
      case 'idx': setItem(ev(t.o, env), ev(t.i, env), v); return;
      case 'attr': throw err('AttributeError', "cannot set attribute '" + t.n + "'");
      case 'tuple': case 'list': case 'paren': {
        const items = t.k === 'paren' ? t.e.items : t.items;
        const vs = iterate(v);
        if (vs.length !== items.length) {
          if (vs.length > items.length) throw err('ValueError', 'too many values to unpack (expected ' + items.length + ')');
          throw err('ValueError', 'not enough values to unpack (expected ' + items.length + ', got ' + vs.length + ')');
        }
        items.forEach((x, i) => assign(x, vs[i], env));
        return;
      }
    }
  }
  function callf(f, args, kw) {
    kw = kw || new Map();
    if (!f || typeof f !== 'object') throw err('TypeError', "'" + tname(f) + "' object is not callable");
    if (f.kind === 'bi') return f.f(args, kw);
    if (f.kind === 'bm') return method(f.self, f.name, args, kw);
    if (f.kind === 'fn') {
      if (++depth > 200) { depth = 0; throw err('RecursionError', 'maximum recursion depth exceeded'); }
      const loc = new Map(), ps = f.params;
      let ai = 0;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (p.star) { loc.set(p.n, tup(args.slice(ai))); ai = args.length; continue; }
        if (ai < args.length) { if (kw.has(p.n)) throw err('TypeError', f.name + "() got multiple values for argument '" + p.n + "'"); loc.set(p.n, args[ai++]); }
        else if (kw.has(p.n)) loc.set(p.n, kw.get(p.n));
        else if (p.dv !== undefined) loc.set(p.n, p.dv);
        else {
          const miss = ps.slice(i).filter(q => !q.star && q.dv === undefined && !kw.has(q.n)).map(q => "'" + q.n + "'");
          throw err('TypeError', f.name + '() missing ' + miss.length + ' required positional argument' + (miss.length > 1 ? 's' : '') + ': ' + miss.join(miss.length > 2 ? ', ' : ' and '));
        }
      }
      if (ai < args.length) throw err('TypeError', f.name + '() takes ' + ps.length + ' positional argument' + (ps.length === 1 ? '' : 's') + ' but ' + args.length + (args.length === 1 ? ' was' : ' were') + ' given');
      for (const k of kw.keys()) if (!ps.some(p => p.n === k)) throw err('TypeError', f.name + "() got an unexpected keyword argument '" + k + "'");
      const env = { loc, locals: f.locals, globals: f.globals, closure: f.closure };
      const saved = curLine;
      try {
        if (f.lambda) return ev(f.body, env);
        exec(f.body, env);
        return null;
      } catch (e) {
        if (e instanceof Sig && e.k === 'return') return e.v;
        if (e instanceof PyErr && !e.line) e.line = curLine;   // linha onde o erro aconteceu
        throw e;
      } finally { depth--; curLine = saved; }
    }
    throw err('TypeError', "'" + tname(f) + "' object is not callable");
  }
  function scanLocals(body, set, glob) {
    for (const s of body) {
      if (s.k === 'assign') s.targets.forEach(t => collectNames(t, set));
      else if (s.k === 'aug') collectNames(s.t, set);
      else if (s.k === 'for') { collectNames(s.target, set); scanLocals(s.body, set, glob); }
      else if (s.k === 'if') { scanLocals(s.body, set, glob); scanLocals(s.orelse, set, glob); }
      else if (s.k === 'while') scanLocals(s.body, set, glob);
      else if (s.k === 'def') set.add(s.name);
      else if (s.k === 'global') s.names.forEach(n => glob.add(n));
    }
    glob.forEach(n => set.delete(n));
  }
  function collectNames(t, set) {
    if (t.k === 'name') set.add(t.n);
    else if (t.k === 'tuple' || t.k === 'list') t.items.forEach(x => collectNames(x, set));
    else if (t.k === 'paren') collectNames(t.e, set);
  }

  function ev(e, env) {
    switch (e.k) {
      case 'const': return e.v;
      case 'name': return lookup(e.n, env);
      case 'join': {
        let s = '';
        for (const p of e.parts) {
          if (p.k === 'const') s += p.v;
          else if (p.k === 'fmt') { let v = ev(p.e, env); if (p.conv === 'r') v = repr(v); else if (p.conv === 's') v = str(v); s += format(v, p.spec); }
          else s += str(ev(p, env));
        }
        return s;
      }
      case 'list': return e.items.map(x => ev(x, env));
      case 'tuple': return tup(e.items.map(x => ev(x, env)));
      case 'paren': return ev(e.e, env);
      case 'dict': { const d = new PyDict(); e.items.forEach(([k, v]) => { const kk = ev(k, env); d.m.set(dkey(kk), [kk, ev(v, env)]); }); return d; }
      case 'bin': return binop(e.op, ev(e.a, env), ev(e.b, env));
      case 'neg': { const v = ev(e.a, env); if (!isNum(v)) throw err('TypeError', "bad operand type for unary -: '" + tname(v) + "'"); return isFl(v) ? new Fl(-v.v) : -num(v); }
      case 'pos': { const v = ev(e.a, env); if (!isNum(v)) throw err('TypeError', "bad operand type for unary +: '" + tname(v) + "'"); return isFl(v) ? v : num(v); }
      case 'not': return !truthy(ev(e.a, env));
      case 'and': { const a = ev(e.a, env); return truthy(a) ? ev(e.b, env) : a; }
      case 'or': { const a = ev(e.a, env); return truthy(a) ? a : ev(e.b, env); }
      case 'ifexp': return truthy(ev(e.c, env)) ? ev(e.a, env) : ev(e.b, env);
      case 'cmp': {
        let a = ev(e.first, env);
        for (let i = 0; i < e.ops.length; i++) {
          const b = ev(e.rest[i], env);
          if (!compare(e.ops[i], a, b)) return false;
          a = b;
        }
        return true;
      }
      case 'idx': return getItem(ev(e.o, env), ev(e.i, env));
      case 'slice': return getSlice(ev(e.o, env), e.a && ev(e.a, env), e.b && ev(e.b, env), e.c && ev(e.c, env));
      case 'attr': {
        const o = ev(e.o, env);
        if (!hasMethod(o, e.n)) throw err('AttributeError', "'" + tname(o) + "' object has no attribute '" + e.n + "'");
        return { kind: 'bm', self: o, name: e.n };
      }
      case 'call': {
        const f = ev(e.f, env); const args = [];
        for (const a of e.args) { if (a.k === 'star') args.push(...iterate(ev(a.a, env))); else args.push(ev(a, env)); }
        const kw = new Map(); e.kw.forEach(([n, v]) => kw.set(n, ev(v, env)));
        const saved = curLine; curLine = e.line || curLine;
        const r = callf(f, args, kw);
        curLine = saved;
        return r;
      }
      case 'lambda': {
        return { kind: 'fn', name: '<lambda>', lambda: true, body: e.body, params: e.params.map(p => ({ n: p.n })), locals: new Set(e.params.map(p => p.n)), globals: new Set(), closure: env.loc ? [env.loc].concat(env.closure || []) : null };
      }
      case 'comp': {
        const loc = new Map(env.loc || []);
        const cenv = { loc, locals: env.locals, globals: env.globals, closure: env.closure };
        const res = e.kind === 'dict' ? new PyDict() : [];
        const gen = (i) => {
          if (i === e.gens.length) {
            tick();
            if (e.kind === 'dict') { const k = ev(e.elt, cenv); res.m.set(dkey(k), [k, ev(e.val, cenv)]); }
            else res.push(ev(e.elt, cenv));
            return;
          }
          const g = e.gens[i];
          for (const x of iterate(ev(g.it, cenv)).slice()) {
            assign(g.target, x, cenv);
            if (g.conds.every(c => truthy(ev(c, cenv)))) gen(i + 1);
          }
        };
        gen(0);
        return res;
      }
    }
    throw err('SyntaxError', 'expressão não suportada');
  }

  function exec(body, env) {
    for (const s of body) {
      curLine = s.line || curLine;
      tick();
      switch (s.k) {
        case 'expr': ev(s.e, env); break;
        case 'assign': { const v = ev(s.v, env); for (const t of s.targets) assign(t, v, env); break; }
        case 'aug': {
          const t = s.t;
          if (t.k === 'name') {
            const cur = lookup(t.n, env), rhs = ev(s.v, env);
            assignName(t.n, (s.op === '+' && isList(cur)) ? (cur.push(...iterate(rhs)), cur) : binop(s.op, cur, rhs), env);
          } else if (t.k === 'idx') {
            const o = ev(t.o, env), i = ev(t.i, env);
            setItem(o, i, binop(s.op, getItem(o, i), ev(s.v, env)));
          } else throw err('SyntaxError', "'tuple' is an illegal expression for augmented assignment");
          break;
        }
        case 'if': exec(truthy(ev(s.test, env)) ? s.body : s.orelse, env); break;
        case 'while':
          while (truthy(ev(s.test, env))) {
            tick();
            try { exec(s.body, env); } catch (e) { if (e === BREAK) break; if (e === CONTINUE) continue; throw e; }
          }
          break;
        case 'for': {
          const it = ev(s.iter, env);
          const live = isList(it);
          const arr = live ? it : iterate(it);
          for (let i = 0; i < arr.length; i++) {
            tick();
            curLine = s.line;
            assign(s.target, arr[i], env);
            try { exec(s.body, env); } catch (e) { if (e === BREAK) break; if (e === CONTINUE) continue; throw e; }
          }
          break;
        }
        case 'break': throw BREAK;
        case 'continue': throw CONTINUE;
        case 'pass': break;
        case 'return': throw new Sig('return', s.v ? ev(s.v, env) : null);
        case 'global': if (env.globals) s.names.forEach(n => env.globals.add(n)); break;
        case 'del': {
          const ts = s.t.k === 'tuple' ? s.t.items : [s.t];
          for (const t of ts) {
            if (t.k === 'name') { if (env.loc && env.loc.has(t.n)) env.loc.delete(t.n); else if (G.has(t.n)) G.delete(t.n); else throw err('NameError', "name '" + t.n + "' is not defined"); }
            else if (t.k === 'idx') {
              const o = ev(t.o, env), i = ev(t.i, env);
              if (isList(o)) { const j = toIndex(i, o.length, 'list'); if (j < 0 || j >= o.length) throw err('IndexError', 'list assignment index out of range'); o.splice(j, 1); }
              else if (o instanceof PyDict) { const kk = dkey(i); if (!o.m.has(kk)) throw err('KeyError', repr(i)); o.m.delete(kk); }
              else throw err('TypeError', "'" + tname(o) + "' object doesn't support item deletion");
            }
          }
          break;
        }
        case 'assert': if (!truthy(ev(s.test, env))) throw err('AssertionError', s.msg ? str(ev(s.msg, env)) : ''); break;
        case 'def': {
          const locals = new Set(), globs = new Set();
          s.params.forEach(p => locals.add(p.n));
          scanLocals(s.body, locals, globs);
          const f = { kind: 'fn', name: s.name, body: s.body, locals, globals: globs, closure: env.loc ? [env.loc].concat(env.closure || []) : null,
            params: s.params.map(p => ({ n: p.n, star: p.star, dv: p.d ? ev(p.d, env) : undefined })) };
          assignName(s.name, f, env);
          break;
        }
      }
    }
  }

  /* ---------- métodos ---------- */
  const SM = ['upper', 'lower', 'title', 'capitalize', 'strip', 'lstrip', 'rstrip', 'split', 'join', 'replace', 'startswith', 'endswith', 'find', 'count', 'index', 'isdigit', 'isalpha', 'isalnum', 'isupper', 'islower', 'isspace', 'format', 'center', 'ljust', 'rjust', 'zfill', 'swapcase', 'isnumeric', 'isdecimal', 'splitlines', 'rfind'];
  const LM = ['append', 'pop', 'insert', 'remove', 'index', 'count', 'sort', 'reverse', 'extend', 'clear', 'copy'];
  const DM = ['get', 'keys', 'values', 'items', 'pop', 'update', 'clear', 'copy', 'setdefault'];
  function hasMethod(o, n) {
    if (typeof o === 'string') return SM.indexOf(n) > -1;
    if (isTup(o)) return n === 'index' || n === 'count';
    if (Array.isArray(o)) return LM.indexOf(n) > -1;
    if (o instanceof PyDict) return DM.indexOf(n) > -1;
    if (isInt(o) && !isFl(o)) return n === 'bit_length';
    if (isFl(o)) return n === 'is_integer';
    return false;
  }
  function needStr(v, m) { if (typeof v !== 'string') throw err('TypeError', m + ' arg must be None or str'); }
  function method(o, n, a, kw) {
    if (typeof o === 'string') {
      switch (n) {
        case 'upper': return o.toUpperCase();
        case 'lower': return o.toLowerCase();
        case 'swapcase': return Array.from(o).map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('');
        case 'title': return o.toLowerCase().replace(/(^|[^A-Za-zÀ-ÿ])([a-zà-ÿ])/g, (m, p, c) => p + c.toUpperCase());
        case 'capitalize': return o.charAt(0).toUpperCase() + o.slice(1).toLowerCase();
        case 'strip': case 'lstrip': case 'rstrip': {
          const ch = a[0] == null ? ' \t\n\r\x0b\x0c' : a[0];
          let s = 0, e = o.length;
          if (n !== 'rstrip') while (s < e && ch.indexOf(o[s]) > -1) s++;
          if (n !== 'lstrip') while (e > s && ch.indexOf(o[e - 1]) > -1) e--;
          return o.slice(s, e);
        }
        case 'split': {
          const sep = a[0] !== undefined ? a[0] : (kw.has('sep') ? kw.get('sep') : null);
          const mx = a[1] !== undefined ? num(a[1]) : (kw.has('maxsplit') ? num(kw.get('maxsplit')) : -1);
          if (sep === null) {
            const parts = o.trim().split(/\s+/).filter(x => x !== '');
            if (mx >= 0 && parts.length > mx + 1) { const r = parts.slice(0, mx); let rest = o.trim(); for (let i = 0; i < mx; i++) rest = rest.replace(/^\S+\s+/, ''); r.push(rest); return r; }
            return parts;
          }
          if (sep === '') throw err('ValueError', 'empty separator');
          const parts = o.split(sep);
          if (mx >= 0 && parts.length > mx + 1) return parts.slice(0, mx).concat([parts.slice(mx).join(sep)]);
          return parts;
        }
        case 'splitlines': return o.split(/\r?\n/).filter((x, i, arr) => !(i === arr.length - 1 && x === ''));
        case 'join': {
          const items = iterate(a[0]);
          items.forEach((x, i) => { if (typeof x !== 'string') throw err('TypeError', 'sequence item ' + i + ': expected str instance, ' + tname(x) + ' found'); });
          return items.join(o);
        }
        case 'replace': { needStr(a[0], 'replace()'); return a[2] !== undefined ? (() => { let s = o, c = num(a[2]), r = ''; while (c-- > 0) { const i = s.indexOf(a[0]); if (i < 0) break; r += s.slice(0, i) + a[1]; s = s.slice(i + a[0].length); } return r + s; })() : o.split(a[0]).join(a[1]); }
        case 'startswith': return isTup(a[0]) ? a[0].some(x => o.startsWith(x)) : o.startsWith(a[0]);
        case 'endswith': return isTup(a[0]) ? a[0].some(x => o.endsWith(x)) : o.endsWith(a[0]);
        case 'find': return o.indexOf(a[0]);
        case 'rfind': return o.lastIndexOf(a[0]);
        case 'index': { const i = o.indexOf(a[0]); if (i < 0) throw err('ValueError', 'substring not found'); return i; }
        case 'count': return a[0] === '' ? o.length + 1 : o.split(a[0]).length - 1;
        case 'isdigit': case 'isnumeric': case 'isdecimal': return o.length > 0 && /^[0-9]+$/.test(o);
        case 'isalpha': return o.length > 0 && /^[A-Za-zÀ-ÖØ-öø-ÿ]+$/.test(o);
        case 'isalnum': return o.length > 0 && /^[A-Za-z0-9À-ÖØ-öø-ÿ]+$/.test(o);
        case 'isupper': return /[A-Za-zÀ-ÿ]/.test(o) && o === o.toUpperCase();
        case 'islower': return /[A-Za-zÀ-ÿ]/.test(o) && o === o.toLowerCase();
        case 'isspace': return o.length > 0 && /^\s+$/.test(o);
        case 'format': return strFormat(o, a, kw);
        case 'center': { const w = num(a[0]), f = a[1] || ' ', pad = w - o.length; if (pad <= 0) return o; const l = Math.floor(pad / 2) + (pad % 2 && w % 2 ? 1 : 0); return f.repeat(l) + o + f.repeat(pad - l); }
        case 'ljust': return o.padEnd(num(a[0]), a[1] || ' ');
        case 'rjust': return o.padStart(num(a[0]), a[1] || ' ');
        case 'zfill': { const w = num(a[0]); if (o[0] === '-' || o[0] === '+') return o[0] + o.slice(1).padStart(w - 1, '0'); return o.padStart(w, '0'); }
      }
    }
    if (Array.isArray(o)) {
      switch (n) {
        case 'append': o.push(a[0]); return null;
        case 'extend': o.push(...iterate(a[0])); return null;
        case 'insert': { let i = num(a[0]); if (i < 0) i = Math.max(0, o.length + i); o.splice(Math.min(i, o.length), 0, a[1]); return null; }
        case 'pop': {
          if (!o.length) throw err('IndexError', 'pop from empty list');
          let i = a.length ? num(a[0]) : o.length - 1; if (i < 0) i += o.length;
          if (i < 0 || i >= o.length) throw err('IndexError', 'pop index out of range');
          return o.splice(i, 1)[0];
        }
        case 'remove': { const i = o.findIndex(x => eq(x, a[0])); if (i < 0) throw err('ValueError', 'list.remove(x): x not in list'); o.splice(i, 1); return null; }
        case 'index': { const i = o.findIndex(x => eq(x, a[0])); if (i < 0) throw err('ValueError', repr(a[0]) + ' is not in ' + (isTup(o) ? 'tuple' : 'list')); return i; }
        case 'count': return o.filter(x => eq(x, a[0])).length;
        case 'sort': sortList(o, kw.get('key'), truthy(kw.get('reverse'))); return null;
        case 'reverse': o.reverse(); return null;
        case 'clear': o.length = 0; return null;
        case 'copy': return o.slice();
      }
    }
    if (o instanceof PyDict) {
      switch (n) {
        case 'get': { const p = o.m.get(dkey(a[0])); return p ? p[1] : (a.length > 1 ? a[1] : null); }
        case 'keys': return [...o.m.values()].map(p => p[0]);
        case 'values': return [...o.m.values()].map(p => p[1]);
        case 'items': return [...o.m.values()].map(p => tup([p[0], p[1]]));
        case 'pop': { const kk = dkey(a[0]), p = o.m.get(kk); if (!p) { if (a.length > 1) return a[1]; throw err('KeyError', repr(a[0])); } o.m.delete(kk); return p[1]; }
        case 'update': { const d = a[0]; if (d instanceof PyDict) d.m.forEach((p, k) => o.m.set(k, p)); kw.forEach((v, k) => o.m.set(dkey(k), [k, v])); return null; }
        case 'clear': o.m.clear(); return null;
        case 'copy': { const d = new PyDict(); o.m.forEach((p, k) => d.m.set(k, p.slice())); return d; }
        case 'setdefault': { const kk = dkey(a[0]); if (!o.m.has(kk)) o.m.set(kk, [a[0], a.length > 1 ? a[1] : null]); return o.m.get(kk)[1]; }
      }
    }
    if (n === 'is_integer') return Number.isInteger(o.v);
    if (n === 'bit_length') return num(o) === 0 ? 0 : Math.floor(Math.log2(Math.abs(num(o)))) + 1;
    throw err('AttributeError', "'" + tname(o) + "' object has no attribute '" + n + "'");
  }
  function sortList(o, key, rev) {
    const ks = o.map(x => key && key !== null ? callf(key, [x]) : x);
    const idx = o.map((_, i) => i);
    idx.sort((i, j) => { const a = ks[i], b = ks[j]; if (eq(a, b)) return i - j; const r = lt(a, b, '<') ? -1 : 1; return rev ? -r : r; });
    const copy = idx.map(i => o[i]);
    for (let i = 0; i < o.length; i++) o[i] = copy[i];
  }

  /* ---------- funções embutidas ---------- */
  const bi = (name, f, cls) => B.set(name, { kind: 'bi', name, f, cls });
  bi('print', (a, kw) => {
    const sep = kw.has('sep') && kw.get('sep') !== null ? kw.get('sep') : ' ';
    const end = kw.has('end') && kw.get('end') !== null ? kw.get('end') : '\n';
    write(a.map(str).join(sep) + end);
    return null;
  });
  bi('len', a => length(a[0]));
  bi('range', a => {
    a.forEach(x => { if (!isInt(x)) throw err('TypeError', "'" + tname(x) + "' object cannot be interpreted as an integer"); });
    const n = a.map(num);
    if (n.length === 1) return new Rng(0, n[0], 1);
    if (n[2] === 0) throw err('ValueError', 'range() arg 3 must not be zero');
    return new Rng(n[0], n[1], n.length > 2 ? n[2] : 1);
  });
  bi('int', a => {
    const v = a[0];
    if (v === undefined) return 0;
    if (typeof v === 'string') {
      const base = a[1] !== undefined ? num(a[1]) : 10;
      const s = v.trim().replace(/_/g, '');
      const ok = base === 10 ? /^[+-]?\d+$/.test(s) : s.length > 0;
      const r = parseInt(s, base);
      if (!ok || isNaN(r)) throw err('ValueError', "invalid literal for int() with base " + base + ": " + repr(v));
      return r;
    }
    if (isNum(v)) { const x = num(v); if (!Number.isFinite(x)) throw err('OverflowError', 'cannot convert float infinity to integer'); return Math.trunc(x); }
    throw err('TypeError', "int() argument must be a string, a bytes-like object or a real number, not '" + tname(v) + "'");
  }, true);
  bi('float', a => {
    const v = a[0];
    if (v === undefined) return new Fl(0);
    if (typeof v === 'string') {
      const s = v.trim().toLowerCase();
      if (s === 'inf' || s === '+inf' || s === 'infinity') return new Fl(Infinity);
      if (s === '-inf' || s === '-infinity') return new Fl(-Infinity);
      if (s === 'nan') return new Fl(NaN);
      if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(s.replace(/_/g, ''))) throw err('ValueError', 'could not convert string to float: ' + repr(v));
      return new Fl(parseFloat(s.replace(/_/g, '')));
    }
    if (isNum(v)) return new Fl(num(v));
    throw err('TypeError', "float() argument must be a string or a real number, not '" + tname(v) + "'");
  }, true);
  bi('str', a => a.length ? str(a[0]) : '', true);
  bi('bool', a => a.length ? truthy(a[0]) : false, true);
  bi('list', a => a.length ? iterate(a[0]).slice() : [], true);
  bi('tuple', a => tup(a.length ? iterate(a[0]).slice() : []), true);
  bi('dict', (a, kw) => { const d = new PyDict(); if (a[0] instanceof PyDict) a[0].m.forEach((p, k) => d.m.set(k, p.slice())); else if (a[0]) iterate(a[0]).forEach(p => { const pp = iterate(p); d.m.set(dkey(pp[0]), [pp[0], pp[1]]); }); kw.forEach((v, k) => d.m.set(dkey(k), [k, v])); return d; }, true);
  bi('repr', a => repr(a[0]));
  bi('abs', a => { const v = a[0]; if (!isNum(v)) throw err('TypeError', "bad operand type for abs(): '" + tname(v) + "'"); return isFl(v) ? new Fl(Math.abs(v.v)) : Math.abs(num(v)); });
  bi('round', a => {
    const v = a[0]; if (!isNum(v)) throw err('TypeError', "type " + tname(v) + " doesn't define __round__ method");
    const x = num(v);
    if (a[1] === undefined || a[1] === null) { const r = Math.round(x); return (Math.abs(x % 1) === 0.5) ? (r % 2 === 0 ? r : r - 1) : r; }
    const n = num(a[1]);
    const r = roundHalfEven(x, n);
    return isFl(v) ? new Fl(n >= 0 ? parseFloat(toFixedPy(x, n)) : r) : (n >= 0 ? x : r);
  });
  function minmax(a, kw, isMax, name) {
    const items = a.length === 1 ? iterate(a[0]) : a;
    if (!items.length) { if (kw.has('default')) return kw.get('default'); throw err('ValueError', name + '() iterable argument is empty'); }
    const key = kw.get('key');
    let best = items[0], bk = key ? callf(key, [best]) : best;
    for (let i = 1; i < items.length; i++) {
      const k = key ? callf(key, [items[i]]) : items[i];
      if (isMax ? lt(bk, k, '>') : lt(k, bk, '<')) { best = items[i]; bk = k; }
    }
    return best;
  }
  bi('max', (a, kw) => minmax(a, kw, true, 'max'));
  bi('min', (a, kw) => minmax(a, kw, false, 'min'));
  bi('sum', a => { let s = a.length > 1 ? a[1] : 0; for (const x of iterate(a[0])) s = binop('+', s, x); return s; });
  bi('sorted', (a, kw) => { const r = iterate(a[0]).slice(); sortList(r, kw.get('key'), truthy(kw.get('reverse'))); return r; });
  bi('reversed', a => iterate(a[0]).slice().reverse());
  bi('enumerate', (a, kw) => { const st = a.length > 1 ? num(a[1]) : (kw.has('start') ? num(kw.get('start')) : 0); return iterate(a[0]).map((x, i) => tup([i + st, x])); });
  bi('zip', a => { const ls = a.map(iterate); const n = ls.length ? Math.min(...ls.map(l => l.length)) : 0; const r = []; for (let i = 0; i < n; i++) r.push(tup(ls.map(l => l[i]))); return r; });
  bi('any', a => iterate(a[0]).some(truthy));
  bi('all', a => iterate(a[0]).every(truthy));
  bi('type', a => B.get(tname(a[0])) || { kind: 'bi', name: tname(a[0]), cls: true, f: () => { throw err('TypeError', 'cannot create instances'); } });
  bi('isinstance', a => { const t = tname(a[0]); const cs = isTup(a[1]) ? a[1] : [a[1]]; return cs.some(c => c && (c.name === t || (c.name === 'int' && t === 'bool'))); });
  bi('chr', a => String.fromCodePoint(num(a[0])));
  bi('ord', a => { if (typeof a[0] !== 'string' || [...a[0]].length !== 1) throw err('TypeError', 'ord() expected a character'); return a[0].codePointAt(0); });
  bi('pow', a => binop('**', a[0], a[1]));
  bi('divmod', a => tup([binop('//', a[0], a[1]), binop('%', a[0], a[1])]));
  bi('map', a => iterate(a[1]).map(x => callf(a[0], [x])));
  bi('filter', a => iterate(a[1]).filter(x => a[0] === null ? truthy(x) : truthy(callf(a[0], [x]))));
  bi('input', a => {
    if (a.length) write(str(a[0]));
    if (!stdin.length) throw err('EOFError', 'EOF when reading a line');
    const v = String(stdin.shift()); write(v + '\n'); return v;
  });

  /* ---------- execução ---------- */
  const res = { out: '', error: null, steps: 0, globals: G };
  try {
    const prog = parse(src);
    exec(prog, {});
  } catch (e) {
    if (e instanceof PyErr) res.error = { type: e.type, msg: e.pmsg, line: e.line || curLine };
    else if (e instanceof Sig) res.error = { type: 'SyntaxError', msg: e.k === 'return' ? "'return' outside function" : "'" + e.k + "' outside loop", line: curLine };
    else if (e instanceof RangeError) res.error = { type: 'RecursionError', msg: 'maximum recursion depth exceeded', line: curLine };
    else res.error = { type: 'InternalError', msg: String(e && e.message || e), line: curLine };
  }
  res.out = out.join('');
  res.steps = steps;
  return res;
}

/* ---------- explicações amigáveis dos erros (PT/EN) ---------- */
function explain(e, lang) {
  const pt = lang !== 'en';
  const m = e.msg || '';
  const T = (a, b) => pt ? a : b;
  switch (e.type) {
    case 'TimeoutError': return T('O programa demorou demasiado. Pode haver um ciclo que nunca termina: confirme que a condição do while chega a ficar falsa.', 'The program took too long. There may be a loop that never ends: check that the while condition eventually becomes false.');
    case 'OutputLimit': return T('O programa escreveu texto demais. Confirme se há um print dentro de um ciclo que não termina.', 'The program printed too much. Check for a print inside a loop that never ends.');
    case 'NameError': { const n = (/'([^']+)'/.exec(m) || [])[1]; return T('O nome «' + n + '» não existe. Confirme se o escreveu igual em todo o lado (maiúsculas contam) ou se lhe deu um valor antes de o usar. Se era um texto, ponha-o entre aspas.', 'The name “' + n + '” does not exist. Check that it is spelled the same everywhere (case matters) or that you gave it a value before using it. If it was text, put it in quotes.'); }
    case 'SyntaxError':
      if (/expected ':'/.test(m)) return T('Falta o sinal de dois pontos (:) no fim da linha do if, for, while ou def.', 'A colon (:) is missing at the end of the if, for, while or def line.');
      if (/unterminated string/.test(m)) return T('Um texto abriu aspas e não as fechou.', 'A piece of text opened quotes and did not close them.');
      if (/never closed/.test(m)) return T('Abriu um parêntese, parêntese reto ou chaveta e não o fechou.', 'You opened a bracket or parenthesis and did not close it.');
      if (/Maybe you meant '=='/.test(m)) return T('Para comparar use ==. Um só = serve para guardar um valor numa variável.', 'To compare, use ==. A single = stores a value in a variable.');
      if (/outside/.test(m)) return T('Esta instrução só pode ser usada dentro de uma função (return) ou de um ciclo (break, continue).', 'This statement can only be used inside a function (return) or a loop (break, continue).');
      return T('O Python não entendeu esta linha. Reveja a escrita: aspas, parênteses, dois pontos e sinais.', 'Python could not understand this line. Check the quotes, brackets, colons and symbols.');
    case 'IndentationError':
      if (/expected an indented/.test(m)) return T('Depois de uma linha que termina em dois pontos (:), o bloco seguinte tem de começar mais à direita (4 espaços).', 'After a line ending in a colon (:), the next block must be indented (4 spaces).');
      return T('O alinhamento à esquerda (indentação) não está certo. As linhas do mesmo bloco têm de começar na mesma coluna.', 'The indentation is wrong. Lines in the same block must start in the same column.');
    case 'TypeError':
      if (/concatenate str/.test(m)) return T('Está a juntar texto com um número. Converta o número com str(), ou use uma f-string: f"Total: {total}".', 'You are joining text with a number. Convert the number with str(), or use an f-string: f"Total: {total}".');
      if (/not supported between/.test(m)) return T('Está a comparar valores de tipos diferentes (por exemplo, texto com número). Converta primeiro com int() ou float().', 'You are comparing values of different types (for example text and a number). Convert first with int() or float().');
      if (/for \+: 'int' and 'str'|for \+: 'float' and 'str'/.test(m)) return T('Está a somar um número com texto. Se o texto é um número, converta-o com int() ou float(); se quer juntar texto, use str() no número.', 'You are adding a number and text. If the text is a number, convert it with int() or float(); to join text, use str() on the number.');
      if (/unsupported operand/.test(m)) return T('Esta operação não funciona com estes tipos de dados. Confirme se algum valor é texto quando devia ser número.', 'This operation does not work with these data types. Check whether a value is text when it should be a number.');
      if (/missing \d+ required/.test(m)) return T('A função foi chamada com menos valores do que precisa. Confira os parâmetros da definição (def).', 'The function was called with fewer values than it needs. Check the parameters in its definition (def).');
      if (/takes \d+ positional/.test(m)) return T('A função foi chamada com mais valores do que aceita.', 'The function was called with more values than it accepts.');
      if (/not callable/.test(m)) return T('Está a usar parênteses depois de algo que não é uma função. Talvez tenha dado a uma variável o nome de uma função (por exemplo, sum = 10).', 'You put parentheses after something that is not a function. Perhaps a variable has the name of a function (for example sum = 10).');
      if (/indices must be integers/.test(m)) return T('A posição de uma lista ou texto tem de ser um número inteiro. Use int() se for preciso.', 'A list or text position must be a whole number. Use int() if needed.');
      return T('Um valor tem um tipo de dado diferente do esperado.', 'A value has a different data type than expected.');
    case 'ValueError':
      if (/invalid literal for int/.test(m)) return T('Este texto não pode ser convertido em número inteiro. Para decimais use float().', 'This text cannot be converted to a whole number. For decimals use float().');
      if (/could not convert string to float/.test(m)) return T('Este texto não pode ser convertido em número. Em Python os decimais usam ponto: 2.5, não 2,5.', 'This text cannot be converted to a number. Python uses a dot for decimals: 2.5, not 2,5.');
      if (/unpack/.test(m)) return T('O número de variáveis à esquerda do = não coincide com o número de valores.', 'The number of variables on the left of = does not match the number of values.');
      return T('O valor tem o tipo certo, mas não é aceite aqui.', 'The value has the right type but is not accepted here.');
    case 'ZeroDivisionError': return T('Não é possível dividir por zero. Confirme o valor do divisor antes da divisão.', 'You cannot divide by zero. Check the divisor before dividing.');
    case 'IndexError': return T('Pediu uma posição que não existe. Lembre-se: a primeira posição é 0 e a última é len(lista) - 1.', 'You asked for a position that does not exist. Remember: the first position is 0 and the last is len(list) - 1.');
    case 'KeyError': return T('Esta chave não existe no dicionário. Use .get(chave) para evitar o erro.', 'This key is not in the dictionary. Use .get(key) to avoid the error.');
    case 'AttributeError': return T('Este tipo de valor não tem esse método. Confirme a escrita (por exemplo, append é para listas, upper é para texto).', 'This type of value does not have that method. Check the spelling (for example, append is for lists, upper is for text).');
    case 'RecursionError': return T('A função chama-se a si própria sem parar. Falta um caso que termine a repetição.', 'The function keeps calling itself. A case that stops the repetition is missing.');
    case 'UnboundLocalError': return T('Dentro da função, esta variável é usada antes de receber um valor.', 'Inside the function, this variable is used before it gets a value.');
    case 'EOFError': return T('Nos exercícios não se usa input(): os valores já vêm nas variáveis indicadas no enunciado.', 'Exercises do not use input(): the values come in the variables named in the instructions.');
    case 'AssertionError': return T('Uma verificação (assert) falhou.', 'A check (assert) failed.');
    case 'MemoryError': return T('O resultado ficou grande demais para a memória disponível.', 'The result became too large for the available memory.');
  }
  return T('Ocorreu um erro ao executar o programa.', 'An error occurred while running the program.');
}

const API = { run, explain, version: '1.0' };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
else root.AVIPY = API;
})(typeof window !== 'undefined' ? window : this);
