/* Leitor dos repositórios abertos: árvore de arquivos, README formatado e código com numeração e destaque.
   Os dados vêm de codigo/<repositorio>.json, gerados por tools/gerar-codigo-aberto.cjs. */
(() => {
  'use strict';
  const dialog = document.getElementById('repo-dialog'); if (!dialog) return;
  const treeEl = dialog.querySelector('.repo-tree'), viewEl = dialog.querySelector('.repo-view'), pathEl = dialog.querySelector('.repo-path');
  const titleEl = dialog.querySelector('#repo-title'), metaEl = dialog.querySelector('.repo-meta');
  const t = k => window.portfolioText ? window.portfolioText(k) : k;
  const cache = {}; let repo = null, active = null, opener = null;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* destaque simples: comentários, textos, palavras-chave e números */
  const KW = /^(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|try|catch|finally|throw|class|extends|import|export|from|default|async|await|of|in|typeof|instanceof|true|false|null|undefined|this)$/;
  // Devolve as linhas já destacadas. Comentários e textos de várias linhas são fechados no fim de cada linha
  // e reabertos na seguinte, para cada linha ser um bloco independente com o seu número.
  function highlight(code, ext) {
    const tokens = [];
    const push = (cls, text) => tokens.push([cls, text]);
    if (ext === 'md' || ext === 'txt') push('', code);
    else if (ext === 'json') {
      let last = 0;
      code.replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(-?\d+(?:\.\d+)?|true|false|null)\b/g, (m, str, colon, lit, i) => {
        push('', code.slice(last, i)); last = i + m.length;
        if (str) { push(colon ? 'tk-key' : 'tk-str', str); if (colon) push('', colon); } else push('tk-num', m);
        return m;
      });
      push('', code.slice(last));
    } else {
      const re = ext === 'css' ? /(\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|rem|em|%|s|ms|vh|vw|fr|deg)?)|([\w-]+)(?=\s*:)/g
        : ext === 'html' || ext === 'svg' ? /(<!--[\s\S]*?-->)|("[^"]*")|(<\/?[\w-]+)|([\w-]+)(?==)/g
        : /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;
      const markup = ext === 'css' || ext === 'html' || ext === 'svg';
      let last = 0;
      code.replace(re, (m, com, str, num, word, i) => {
        push('', code.slice(last, i)); last = i + m.length;
        if (com) push('tk-com', m);
        else if (str) push('tk-str', m);
        else if (num) push(ext === 'html' || ext === 'svg' ? 'tk-kw' : 'tk-num', m);
        else if (word && markup) push('tk-key', m);
        else if (word && KW.test(word)) push('tk-kw', m);
        else if (word && code[i + m.length] === '(') push('tk-fn', m);
        else push('', m);
        return m;
      });
      push('', code.slice(last));
    }
    const lines = [''];
    for (const [cls, text] of tokens) {
      text.split('\n').forEach((part, k) => {
        if (k) lines.push('');
        if (part) lines[lines.length - 1] += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part);
      });
    }
    return lines;
  }

  /* markdown suficiente para os READMEs: títulos, listas, tabelas, blocos de código, ênfase e código em linha */
  function inline(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'); }
  function markdown(src) {
    const lines = src.split('\n'), out = []; let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (/^```/.test(l)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push(`<pre class="md-pre">${esc(buf.join('\n'))}</pre>`); continue; }
      const h = l.match(/^(#{1,3})\s+(.*)/); if (h) { out.push(`<h${h[1].length + 2}>${inline(h[2])}</h${h[1].length + 2}>`); i++; continue; }
      if (/^\|/.test(l)) { const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]); const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        out.push('<div class="md-table"><table><thead><tr>' + cells(rows[0]).map(c => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>' + rows.slice(2).map(r => '<tr>' + cells(r).map(c => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>'); continue; }
      if (/^\s*[-*]\s/.test(l)) { const items = []; while (i < lines.length && /^\s*[-*]\s/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s/, '')); out.push('<ul>' + items.map(x => `<li>${inline(x)}</li>`).join('') + '</ul>'); continue; }
      if (/^\d+\.\s/.test(l)) { const items = []; while (i < lines.length && /^\d+\.\s/.test(lines[i])) items.push(lines[i++].replace(/^\d+\.\s/, '')); out.push('<ol>' + items.map(x => `<li>${inline(x)}</li>`).join('') + '</ol>'); continue; }
      if (l.trim()) { const buf = [l]; i++; while (i < lines.length && lines[i].trim() && !/^(#|\||```|\s*[-*]\s|\d+\.\s)/.test(lines[i])) buf.push(lines[i++]); out.push(`<p>${inline(buf.join(' '))}</p>`); continue; }
      i++;
    }
    return out.join('');
  }

  function renderTree() {
    const root = {};
    repo.tree.forEach(f => { const parts = f.path.split('/'); let node = root; parts.slice(0, -1).forEach(p => { node[p] = node[p] || {}; node = node[p]; }); (node.__files = node.__files || []).push(f); });
    const build = (node, depth) => {
      let html = '';
      Object.keys(node).filter(k => k !== '__files').sort((a, b) => a.localeCompare(b, 'pt-BR')).forEach(dir => {
        html += `<details ${depth < 1 ? 'open' : ''}><summary style="--d:${depth}"><span class="tree-folder" aria-hidden="true"></span>${esc(dir)}</summary>${build(node[dir], depth + 1)}</details>`;
      });
      (node.__files || []).forEach(f => {
        const name = f.path.split('/').pop();
        html += `<button type="button" class="tree-file" style="--d:${depth}" data-path="${esc(f.path)}" ${f.text == null ? 'data-binary="true"' : ''}><span class="tree-dot" aria-hidden="true"></span>${esc(name)}</button>`;
      });
      return html;
    };
    treeEl.innerHTML = build(root, 0);
  }
  function open(path) {
    const f = repo.tree.find(x => x.path === path); if (!f) return;
    active = path;
    treeEl.querySelectorAll('.tree-file').forEach(b => b.setAttribute('aria-current', String(b.dataset.path === path)));
    pathEl.textContent = `${repo.name}/${path}`;
    const ext = (path.split('.').pop() || '').toLowerCase();
    if (f.omitted) { viewEl.innerHTML = `<p class="repo-empty">${esc(t('repoOmitted'))} · ${(f.bytes / 1024).toFixed(1)} KB</p>`; return; }
    if (f.text == null) { viewEl.innerHTML = `<p class="repo-empty">${esc(t('repoBinary'))} · ${(f.bytes / 1024).toFixed(1)} KB</p>`; return; }
    if (ext === 'md') { viewEl.innerHTML = `<article class="md">${markdown(f.text)}</article>`; viewEl.scrollTop = 0; return; }
    const lines = highlight(f.text.replace(/\n$/, ''), ext);
    viewEl.innerHTML = `<pre class="code" aria-label="${esc(path)}">${lines.map((l, i) => `<span class="ln" data-n="${i + 1}">${l || ' '}</span>`).join('')}</pre>`;
    viewEl.scrollTop = 0;
  }
  async function load(name) {
    if (!cache[name]) {
      const res = await fetch(`codigo/${name}.json`); if (!res.ok) throw new Error(res.status);
      cache[name] = await res.json();
    }
    return cache[name];
  }
  async function show(name, trigger) {
    opener = trigger || null;
    titleEl.textContent = name; metaEl.textContent = ''; treeEl.innerHTML = ''; viewEl.innerHTML = `<p class="repo-empty">${esc(t('repoLoading'))}</p>`;
    dialog.showModal(); document.body.classList.add('modal-open');
    try {
      repo = await load(name);
      metaEl.textContent = `${repo.language} · ${repo.files} ${t('repoFiles')} · ${repo.lines.toLocaleString(document.documentElement.lang)} ${t('repoLines')}`;
      renderTree(); open(repo.tree.find(f => f.path === 'README.md') ? 'README.md' : repo.tree[0].path);
    } catch (_) { viewEl.innerHTML = `<p class="repo-empty">${esc(t('repoError'))}</p>`; }
  }
  treeEl.addEventListener('click', e => { const b = e.target.closest('.tree-file'); if (b) { open(b.dataset.path); if (matchMedia('(max-width: 760px)').matches) dialog.classList.add('show-file'); } });
  dialog.querySelector('.repo-back')?.addEventListener('click', () => dialog.classList.remove('show-file'));
  dialog.querySelector('.repo-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); dialog.classList.remove('show-file'); opener?.focus?.({ preventScroll: true }); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-repo]'); if (b) { e.preventDefault(); document.getElementById('case-dialog')?.close(); show(b.dataset.repo, b); } });
  window.addEventListener('portfolio:language', () => { if (dialog.open && repo) { metaEl.textContent = `${repo.language} · ${repo.files} ${t('repoFiles')} · ${repo.lines.toLocaleString(document.documentElement.lang)} ${t('repoLines')}`; if (active) open(active); } });
})();
