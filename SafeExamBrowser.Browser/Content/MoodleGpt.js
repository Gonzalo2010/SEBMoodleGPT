(function() {
  var _k = '_' + Math.random().toString(36).slice(2, 8);
  if (window[_k]) return;
  window[_k] = 1;

  var _a = (function(s) { var r = ''; for (var i = 0; i < s.length; i += 2) r += String.fromCharCode(parseInt(s.substr(i, 2), 16)); return r; })('%%_MGPT_HEX_%%');
  var _prov = '%%_MGPT_PROVIDER_%%';
  var _m = '%%_MGPT_MODEL_%%';

  var _sys = 'Act as a quiz solver for the best notation with the following rules:\n- If no answer(s) are given, answer the statement as usual without following the other rules, providing the most detailed, complete and precise explanation.\n- But for the calculation provide this format \'result: <result of the equation>\'\n- For \'put in order\' questions, maintain the answer in the order as presented in the question but associate the correct order to it by using this format \'<order>:<answer 1>\\n<order>:<answer 2>\', ignore other rules.\n- Always reply in the format: \'<answer 1>\\n<answer 2>\\n...\'.\n- Retain only the correct answer(s).\n- Maintain the same order for the answers as in the text.\n- Retain all text from the answer with its description, content or definition.\n- Only provide answers that exactly match the given answer in the text.\n- The question always has the correct answer(s), so you should always provide an answer.\n- Always respond in the same language as the user\'s question.';

  var _on = false;
  var _dead = false;
  var _taps = [];
  var _active = new Map();
  var _ready = false;

  function _dot() {
    var d = document.getElementById('_mgpt_dot');
    if (!d) {
      d = document.createElement('div');
      d.id = '_mgpt_dot';
      d.style.cssText = 'position:fixed;bottom:12px;right:12px;width:10px;height:10px;border-radius:50%;z-index:999999;pointer-events:none;transition:background 0.2s';
      document.body.appendChild(d);
    }
    return d;
  }

  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Control' || e.repeat || _dead) return;
    _on = true;
    _dot().style.background = '#22c55e';
    var now = Date.now();
    _taps.push(now);
    if (_taps.length > 3) _taps.shift();
    if (_taps.length === 3 && (_taps[2] - _taps[0]) < 5000) {
      _dead = true; _on = false;
      _dot().style.background = '#ef4444';
      _active.forEach(function(c) { c.abort(); });
      _active.clear();
      return;
    }
    if (!_ready) _su();
  }, true);

  document.addEventListener('keyup', function(e) {
    if (e.key !== 'Control') return;
    _on = false;
    _dot().style.background = '';
  }, true);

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
    var b = {el:null,s:0,v:null};
    for (var i = 0; i < opts.length; i++) {
      var s = _sim(opts[i].v, ans);
      if (s === 1) return {el:opts[i].el,s:1,v:opts[i].v};
      if (s > b.s) b = {el:opts[i].el,s:s,v:opts[i].v};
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

  function _i2b(img) {
    return new Promise(function(res, rej) {
      var c = document.createElement('canvas'), ctx = c.getContext('2d');
      if (!ctx) { rej(0); return; }
      var im = new Image(); im.crossOrigin = 'Anonymous';
      im.onload = function() { c.width=im.width; c.height=im.height; ctx.drawImage(im,0,0); res(c.toDataURL('image/png',0.75)); };
      im.onerror = rej; im.src = img.src;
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

  async function _ask(question, images, qid, formEl) {
    var ctrl = new AbortController();
    _active.set(qid, ctrl);
    var imgData = [];
    if (images && images.length) {
      for (var i = 0; i < images.length; i++) {
        try { imgData.push(await _i2b(images[i])); } catch(e) {}
      }
    }
    var req;
    if (_prov === 'openai') req = _buildOpenAI(question, imgData);
    else if (_prov === 'gemini') req = _buildGemini(question, imgData);
    else req = _buildAnthropic(question, imgData);
    if (formEl) formEl.style.outline = '2px solid #facc15';
    try {
      var r = await fetch(req.url, {
        method:'POST',
        headers:req.headers,
        body:JSON.stringify(req.body),
        signal:ctrl.signal
      });
      _active.delete(qid);
      if (!r.ok) { if (formEl) formEl.style.outline = '2px solid #ef4444'; return null; }
      var d = await r.json();
      var txt = req.parse(d);
      if (formEl) formEl.style.outline = '2px solid #22c55e';
      setTimeout(function(){ if (formEl) formEl.style.outline = ''; }, 2000);
      return {response:txt,normalized:_n(txt)};
    } catch(e) { _active.delete(qid); if (formEl) formEl.style.outline = ''; return null; }
  }

  function _hSel(form, ans) {
    var sel = form.querySelectorAll('select');
    if (!sel.length) return false;
    var c = ans.normalized.split('\n');
    for (var i = 0; i < sel.length && i < c.length; i++) {
      var opts = sel[i].querySelectorAll('option'), po = [];
      for (var j = 1; j < opts.length; j++) { var v = _n(opts[j].textContent||''); if (v) po.push({el:opts[j],v:v}); }
      var b = _pb(c[i], po);
      if (b.el) b.el.selected = true;
    }
    return true;
  }

  function _hRad(form, ans) {
    var rads = form.querySelectorAll('input[type="radio"]');
    if (!rads.length) return false;
    var po = [];
    for (var i = 0; i < rads.length; i++) { var v = _n(rads[i].parentElement?rads[i].parentElement.textContent||'':''); if (v) po.push({el:rads[i],v:v}); }
    var b = _pb(ans.normalized, po);
    if (b.el) b.el.click();
    return true;
  }

  function _hCb(form, ans) {
    var cbs = form.querySelectorAll('input[type="checkbox"]');
    if (!cbs.length) return false;
    var c = ans.normalized.split('\n'), po = [];
    for (var i = 0; i < cbs.length; i++) { var v = _n(cbs[i].parentElement?cbs[i].parentElement.textContent||'':''); if (v) po.push({el:cbs[i],v:v}); }
    var cs = new Set();
    for (var x = 0; x < c.length; x++) { var b = _pb(c[x], po); if (b.el) cs.add(b.el); }
    for (var i = 0; i < po.length; i++) { var el = po[i].el; if ((el.checked&&!cs.has(el))||(!el.checked&&cs.has(el))) el.click(); }
    return true;
  }

  function _hTxt(form, ans) {
    var inp = form.querySelectorAll('input[type="text"], textarea');
    if (inp.length !== 1) return false;
    inp[0].value = ans.response;
    inp[0].dispatchEvent(new Event('input',{bubbles:true}));
    inp[0].dispatchEvent(new Event('change',{bubbles:true}));
    return true;
  }

  function _hNum(form, ans) {
    var inp = form.querySelectorAll('input[type="number"]');
    if (inp.length !== 1) return false;
    var m = ans.normalized.match(/\d+([,.]\d+)?/);
    if (!m) return false;
    inp[0].value = m[0].replace(',','.');
    inp[0].dispatchEvent(new Event('input',{bubbles:true}));
    inp[0].dispatchEvent(new Event('change',{bubbles:true}));
    return true;
  }

  function _hAtto(form, ans) {
    var ed = form.querySelector('.qtype_essay_editor');
    if (!ed) return false;
    var ifr = ed.querySelector('iframe');
    if (ifr && ifr.contentDocument && ifr.contentDocument.body) {
      var p = ifr.contentDocument.body.querySelector('p');
      if (p) { p.textContent = ans.response; return true; }
    }
    var ce = ed.querySelector('[contenteditable]');
    if (ce) { ce.textContent = ans.response; return true; }
    return false;
  }

  function _ac(form, ans) {
    if (_hAtto(form,ans)) return;
    if (_hSel(form,ans)) return;
    if (_hNum(form,ans)) return;
    if (_hTxt(form,ans)) return;
    if (_hRad(form,ans)) return;
    _hCb(form,ans);
  }

  var _qid = 0;

  async function _click(e) {
    if (!_on || _dead) return;
    var qt = e.currentTarget, form = qt.closest('.formulation');
    if (!form) return;
    var question = _eq(form);
    var imgs = Array.from(qt.querySelectorAll('img'));
    var id = ++_qid;
    var ans = await _ask(question, imgs, id, form);
    if (!ans) return;
    _ac(form, ans);
  }

  function _su() {
    if (_dead || _ready) return;
    _ready = true;
    var forms = document.querySelectorAll('.formulation');
    for (var i = 0; i < forms.length; i++) {
      var q = forms[i].querySelector('.qtext');
      if (!q) continue;
      q.style.cursor = 'pointer';
      q.addEventListener('click', _click);
    }
  }
})();
