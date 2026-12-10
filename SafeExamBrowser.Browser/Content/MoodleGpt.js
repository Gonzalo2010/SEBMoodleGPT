(function() {
  var _k = '_' + Math.random().toString(36).slice(2, 8);
  if (window[_k]) return;
  window[_k] = 1;

  var _a = (function(s) { var r = ''; for (var i = 0; i < s.length; i += 2) r += String.fromCharCode(parseInt(s.substr(i, 2), 16)); return r; })('%%_MGPT_HEX_%%');
  var _prov = '%%_MGPT_PROVIDER_%%';
  var _m = '%%_MGPT_MODEL_%%';

  var _sys = 'Act as a quiz solver for the best notation with the following rules:\n- If no answer(s) are given, answer the statement as usual without following the other rules, providing the most detailed, complete and precise explanation.\n- But for the calculation provide this format \'result: <result of the equation>\'\n- For \'put in order\' questions, maintain the answer in the order as presented in the question but associate the correct order to it by using this format \'<order>:<answer 1>\\n<order>:<answer 2>\', ignore other rules.\n- Always reply in the format: \'<answer 1>\\n<answer 2>\\n...\'.\n- Retain only the correct answer(s).\n- Maintain the same order for the answers as in the text.\n- Retain all text from the answer with its description, content or definition.\n- Only provide answers that exactly match the given answer in the text.\n- The question always has the correct answer(s), so you should always provide an answer.\n- Always respond in the same language as the user\'s question.';

  var _mode = 1;   // 1=fill, 2=LED
  var _active = false;
  var _busy = new Set();

  // BUG3+BUG5: preventDefault+stopPropagation en 1 y 2
  document.addEventListener('keydown', function(e) {
    if (e.repeat) return;
    if (e.key === '1') {
      e.preventDefault();
      e.stopPropagation();
      _active = !_active;
      _updateCursors();
    } else if (e.key === '2') {
      e.preventDefault();
      e.stopPropagation();
      _mode = _mode === 1 ? 2 : 1;
    }
  }, true);

  // BUG6: indicador visual de estado activo
  function _updateCursors() {
    var qs = document.querySelectorAll('.formulation .qtext');
    for (var i = 0; i < qs.length; i++) {
      qs[i].style.cursor = _active ? 'pointer' : 'default';
      qs[i].style.outline = _active ? '1px dashed #94a3b8' : '';
    }
  }

  function _n(t, lc) {
    if (lc !== false) t = t.toLowerCase();
    return t.replace(/\n+/gi,'\n').replace(/(\n\s*\n)+/g,'\n').replace(/[ \t]+/gi,' ').trim()
      .replace(/^[a-z\d]\.\s/gi,'').replace(/\n[a-z\d]\.\s/gi,'\n');
  }

  function _sim(a, b) {
    a = a.replace(/\s+/g,''); b = b.replace(/\s+/g,'');
    if (!a.length) return !b.length ? 1 : 0;
    if (!b.length) return 0;
    var mx = [];
    for (var i = 0; i <= a.length; i++) {
      mx[i] = [i];
      for (var j = 1; j <= b.length; j++)
        mx[i][j] = i === 0 ? j : Math.min(mx[i-1][j]+1, mx[i][j-1]+1, mx[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    }
    var l = Math.max(a.length, b.length);
    return (l - mx[a.length][b.length]) / l;
  }

  function _pb(ans, opts) {
    var b = {el:null, s:0, v:null, idx:-1};
    for (var i = 0; i < opts.length; i++) {
      var s = _sim(opts[i].v, ans);
      if (s === 1) return {el:opts[i].el, s:1, v:opts[i].v, idx:i};
      if (s > b.s) b = {el:opts[i].el, s:s, v:opts[i].v, idx:i};
    }
    return b;
  }

  function _tts(table) {
    var rows = table.querySelectorAll('tr'), t = [];
    for (var i = 0; i < rows.length; i++) {
      var cells = rows[i].querySelectorAll('td, th'), r = [];
      for (var j = 0; j < cells.length; j++) r.push((cells[j].textContent||'').trim());
      t.push(r);
    }
    return t.map(function(r){return r.join(' | ');}).join('\n');
  }

  function _eq(container) {
    var q = container.innerText;
    var h = container.querySelectorAll('.accesshide');
    for (var i = 0; i < h.length; i++) q = q.replace(h[i].innerText,'');
    var at = container.querySelector('.qtype_essay_editor');
    if (at) q = q.replace(at.innerText,'');
    var cl = container.querySelector('[role="button"]');
    if (cl) q = q.replace(cl.innerText,'');
    var tb = container.querySelectorAll('.qtext table');
    for (var t = 0; t < tb.length; t++) q = q.replace(tb[t].innerText,'\n'+_tts(tb[t])+'\n');
    return _n(q, false);
  }

  // BUG11: intentar con y sin crossOrigin
  function _i2b(img) {
    return new Promise(function(res, rej) {
      var c = document.createElement('canvas'), ctx = c.getContext('2d');
      if (!ctx) { rej(0); return; }
      var im = new Image();
      im.onload = function() { c.width=im.width; c.height=im.height; ctx.drawImage(im,0,0); try { res(c.toDataURL('image/png',0.75)); } catch(e) { rej(e); } };
      im.onerror = function() {
        // BUG11: retry sin crossOrigin (sin CORS)
        var im2 = new Image();
        im2.onload = function() { c.width=im2.width; c.height=im2.height; ctx.drawImage(im2,0,0); try { res(c.toDataURL('image/png',0.75)); } catch(e) { rej(e); } };
        im2.onerror = rej;
        im2.src = img.src;
      };
      im.crossOrigin = 'Anonymous';
      im.src = img.src;
    });
  }

  function _buildAnthropic(question, images) {
    var content = [];
    for (var i = 0; i < images.length; i++) {
      var p = images[i].split(','), mt = p[0].match(/data:(.*?);/)[1];
      content.push({type:'image',source:{type:'base64',media_type:mt,data:p[1]}});
    }
    content.push({type:'text',text:question});
    return {
      url: 'https://api.anthropic.com/v1/messages',
      headers: {'Content-Type':'application/json','x-api-key':_a,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body: {model:_m,max_tokens:2000,system:_sys,messages:[{role:'user',content:content}]},
      parse: function(d) { var t=''; for(var i=0;i<d.content.length;i++) if(d.content[i].type==='text') t+=d.content[i].text; return t; }
    };
  }

  function _buildOpenAI(question, images) {
    var content = [];
    for (var i = 0; i < images.length; i++) {
      content.push({type:'image_url',image_url:{url:images[i]}});
    }
    content.push({type:'text',text:question});
    return {
      url: 'https://api.openai.com/v1/chat/completions',
      headers: {'Content-Type':'application/json','Authorization':'Bearer '+_a},
      body: {model:_m,max_tokens:2000,messages:[{role:'system',content:_sys},{role:'user',content:content}]},
      parse: function(d) { return d.choices[0].message.content; }
    };
  }

  function _buildGemini(question, images) {
    var parts = [];
    for (var i = 0; i < images.length; i++) {
      var p = images[i].split(','), mt = p[0].match(/data:(.*?);/)[1];
      parts.push({inline_data:{mime_type:mt,data:p[1]}});
    }
    parts.push({text:question});
    return {
      url: 'https://generativelanguage.googleapis.com/v1beta/models/'+_m+':generateContent?key='+_a,
      headers: {'Content-Type':'application/json'},
      body: {system_instruction:{parts:[{text:_sys}]},contents:[{parts:parts}],generationConfig:{maxOutputTokens:2000}},
      parse: function(d) { return d.candidates[0].content.parts[0].text; }
    };
  }

  // BUG10+BUG15: retorna null si no hay select (no 0), y -1 si hay pero sin match
  function _hSel(form, ans) {
    var sel = form.querySelectorAll('select');
    if (!sel.length) return null;
    var c = ans.normalized.split('\n');
    var opts = sel[0].querySelectorAll('option'), po = [];
    for (var j = 1; j < opts.length; j++) { var v = _n(opts[j].textContent||''); if (v) po.push({el:opts[j],v:v}); }
    var b = _pb(c[0], po);
    if (_mode === 1 && b.el) b.el.selected = true;
    return b.idx; // 0-based index in filtered po, -1 if no match
  }

  function _hRad(form, ans) {
    var rads = form.querySelectorAll('input[type="radio"]');
    if (!rads.length) return null;
    var po = [];
    for (var i = 0; i < rads.length; i++) { var v = _n(rads[i].parentElement?rads[i].parentElement.textContent||'':''); if (v) po.push({el:rads[i],v:v}); }
    var b = _pb(ans.normalized, po);
    if (_mode === 1 && b.el) b.el.click();
    return b.idx; // 0-based, -1 if no match
  }

  // BUG9: devuelve array de índices para multi-respuesta en modo LED
  function _hCb(form, ans) {
    var cbs = form.querySelectorAll('input[type="checkbox"]');
    if (!cbs.length) return null;
    var c = ans.normalized.split('\n'), po = [];
    for (var i = 0; i < cbs.length; i++) { var v = _n(cbs[i].parentElement?cbs[i].parentElement.textContent||'':''); if (v) po.push({el:cbs[i],v:v}); }
    var cs = new Set(), idxs = [];
    for (var x = 0; x < c.length; x++) { var b = _pb(c[x], po); if (b.el && b.idx >= 0) { cs.add(b.el); idxs.push(b.idx); } }
    if (_mode === 1) {
      for (var i = 0; i < po.length; i++) { var el = po[i].el; if ((el.checked&&!cs.has(el))||(!el.checked&&cs.has(el))) el.click(); }
    }
    return idxs.length ? idxs : null;
  }

  function _hTxt(form, ans) {
    var inp = form.querySelectorAll('input[type="text"], textarea');
    if (inp.length !== 1) return false;
    if (_mode === 1) {
      inp[0].value = ans.response;
      inp[0].dispatchEvent(new Event('input',{bubbles:true}));
      inp[0].dispatchEvent(new Event('change',{bubbles:true}));
    }
    return true;
  }

  function _hNum(form, ans) {
    var inp = form.querySelectorAll('input[type="number"]');
    if (inp.length !== 1) return false;
    if (_mode === 1) {
      var m = ans.normalized.match(/\d+([,.]\d+)?/);
      if (m) { inp[0].value = m[0].replace(',','.'); inp[0].dispatchEvent(new Event('input',{bubbles:true})); inp[0].dispatchEvent(new Event('change',{bubbles:true})); }
    }
    return true;
  }

  function _hAtto(form, ans) {
    var ed = form.querySelector('.qtype_essay_editor');
    if (!ed) return false;
    if (_mode === 1) {
      // BUG12: intentar iframe y contenteditable
      try {
        var ifr = ed.querySelector('iframe');
        if (ifr && ifr.contentDocument && ifr.contentDocument.body) {
          var p = ifr.contentDocument.body.querySelector('p') || ifr.contentDocument.body;
          p.textContent = ans.response;
          return true;
        }
      } catch(err) {}
      var ce = ed.querySelector('[contenteditable]');
      if (ce) { ce.textContent = ans.response; }
    }
    return true;
  }

  // BUG9: _apply devuelve array de counts para LED, o null si no aplica
  function _apply(form, ans) {
    if (_hAtto(form, ans)) return null; // essay: sin LED

    var idx = _hSel(form, ans);
    if (idx !== null) return idx >= 0 ? [idx + 1] : null; // 1-based para LED

    idx = _hRad(form, ans);
    if (idx !== null) return idx >= 0 ? [idx + 1] : null;

    if (_hNum(form, ans) || _hTxt(form, ans)) return null;

    var idxs = _hCb(form, ans);
    if (idxs) return idxs.map(function(i){ return i + 1; }); // array de posiciones

    return null;
  }

  function _blink(counts) {
    if (!counts || !counts.length) return;
    if (typeof CefSharp !== 'undefined') {
      CefSharp.PostMessage({Type:'MgptBlink', Counts: counts});
    }
  }

  // BUG1+BUG14: timeout de 15s + BUG4: _busy limpiado tras éxito
  async function _solve(form) {
    if (_busy.has(form)) return;
    _busy.add(form);
    form.style.outline = '2px solid #facc15';

    var question = _eq(form);
    var imgs = Array.from(form.querySelectorAll('.qtext img'));
    var imgData = [];
    for (var i = 0; i < imgs.length; i++) {
      try { imgData.push(await _i2b(imgs[i])); } catch(e) {}
    }

    var req;
    if (_prov === 'openai') req = _buildOpenAI(question, imgData);
    else if (_prov === 'gemini') req = _buildGemini(question, imgData);
    else req = _buildAnthropic(question, imgData);

    var ctrl = new AbortController();
    // BUG14: timeout 15 segundos
    var t = setTimeout(function(){ ctrl.abort(); }, 15000);

    try {
      var r = await fetch(req.url, { method:'POST', headers:req.headers, body:JSON.stringify(req.body), signal: ctrl.signal });
      clearTimeout(t);
      if (!r.ok) { form.style.outline = '2px solid #ef4444'; }
      else {
        var d = await r.json();
        var txt = req.parse(d);
        var ans = {response:txt, normalized:_n(txt)};
        var counts = _apply(form, ans);
        _blink(counts);
        form.style.outline = '2px solid #22c55e';
      }
    } catch(e) {
      clearTimeout(t);
      form.style.outline = '2px solid #ef4444';
    }

    // BUG1: limpiar busy tras terminar (éxito o error) para permitir re-resolver
    setTimeout(function(){ form.style.outline = ''; _busy.delete(form); }, 3000);
  }

  function _attach(form) {
    if (form._mgpt) return;
    form._mgpt = true;
    var q = form.querySelector('.qtext');
    if (!q) return;
    // BUG6+BUG3: cursor según estado; click sin stopPropagation para no interferir con selección
    q.addEventListener('click', function() {
      if (!_active) return;
      _solve(form);
    });
  }

  // BUG7: scan con reintentos para DOM cargado lentamente
  function _scan() {
    var forms = document.querySelectorAll('.formulation');
    for (var i = 0; i < forms.length; i++) _attach(forms[i]);
    _updateCursors();
  }

  _scan();
  setTimeout(_scan, 1000);
  setTimeout(_scan, 3000);

  new MutationObserver(function(muts) {
    var changed = false;
    for (var i = 0; i < muts.length; i++) {
      if (muts[i].addedNodes.length) { changed = true; break; }
    }
    if (changed) _scan();
  }).observe(document.body, { childList: true, subtree: true });
})();
