// Estudo "Não deixando a nossa congregação". Sem bibliotecas.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var guarda = {
    ler: function (k) { try { return JSON.parse(localStorage.getItem('congregar-' + k)) || []; } catch (e) { return []; } },
    por: function (k, v) { try { localStorage.setItem('congregar-' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var rolar = function (el) { el.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'nearest' }); };

  /* índice: parte atual e barra de leitura */
  var links = $$('.indice a'), secs = links.map(function (a) { return $(a.getAttribute('href')); }), barra = $('.barra i'), rolo = $('.indice-rolo'), atual = -1;
  function posicao() {
    var alt = document.documentElement.scrollHeight - innerHeight;
    barra.style.width = (alt > 0 ? Math.min(100, scrollY / alt * 100) : 0) + '%';
    var i = -1;
    secs.forEach(function (s, k) { if (s.getBoundingClientRect().top < innerHeight * 0.4) i = k; });
    if (i === atual) return;
    atual = i;
    links.forEach(function (a, k) { a.classList.toggle('on', k === i); });
    if (i >= 0) rolo.scrollTo({ left: links[i].offsetLeft - rolo.clientWidth / 2 + links[i].offsetWidth / 2, behavior: calmo ? 'auto' : 'smooth' });
  }
  addEventListener('scroll', posicao, { passive: true });
  posicao();

  /* 1. palavras do texto */
  var NOTAS = {
    reter: ['Retenhamos firmes: segurar e não soltar a esperança que confessamos.', '#juntos', 'Ver quem se reunia e perseverava →'],
    fiel: ['O motivo da firmeza não está em nós: quem prometeu é fiel.', '#pontos', 'Ver os três pontos →'],
    considerar: ['Consideremo-nos (katanoeō): observar o irmão com atenção, perceber como ele está.', '#w-considerar', 'Entender a palavra →'],
    estimular: ['Estimularmos (paroxysmos): quase “provocar”, despertar no outro o desejo de amar e fazer o bem.', '#w-estimular', 'Entender a palavra →'],
    obras: ['Boas obras: as ações que nascem do fruto do Espírito.', '#fruto', 'Ver o fruto e as obras →'],
    congregacao: ['A reunião dos que creem. Há um motivo para estar junto.', '#casa', 'Entrar na casa →'],
    admoestar: ['Admoestando-nos (parakaleō): exortar, encorajar e consolar.', '#w-admoestar', 'Entender a palavra →'],
    dia: ['Aquele Dia: a volta de Jesus. Quanto mais perto, mais devemos fazer isso.', '#w-dia', 'Ver o Dia se aproximar →']
  };
  var nota = $('#nota');
  $$('.pal').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = NOTAS[b.dataset.pal];
      $$('.pal').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('p', nota).textContent = n[0];
      $('a', nota).textContent = n[2];
      $('a', nota).href = n[1];
      nota.hidden = false;
      nota.style.animation = 'none'; void nota.offsetWidth; nota.style.animation = '';
      rolar(nota);
    });
  });

  /* 2. a casa */
  var ids = $$('.chip', $('#chips')).map(function (c) { return c.dataset.id; });
  var vistas = guarda.ler('casa').filter(function (i) { return ids.indexOf(i) >= 0; });
  var palco = $('#palco'), painel = $('#painel'), rotulo = $('#rotulo'), sel = null;
  function pintar() {
    $$('.hot, .num, #chips .chip').forEach(function (e) {
      e.classList.toggle('luz', vistas.indexOf(e.dataset.id) >= 0);
      if (!e.classList.contains('num')) e.classList.toggle('ativa', e.dataset.id === sel);
    });
    $('#conta').textContent = vistas.length + ' de 7 luzes';
    $$('.velas i').forEach(function (v, k) { v.classList.toggle('on', k < vistas.length); });
    $('.veu').style.background = 'rgba(14, 20, 40, ' + (0.46 * (1 - vistas.length / 7)).toFixed(3) + ')';
    $('#completo').hidden = vistas.length < 7;
  }
  function abrir(id, daImagem) {
    sel = id;
    if (vistas.indexOf(id) < 0) { vistas.push(id); guarda.por('casa', vistas); }
    $$('.ponto').forEach(function (p) { p.hidden = p.id !== 'p-' + id; });
    $('.vazio').hidden = true;
    painel.classList.add('aberto');
    painel.scrollTop = 0;
    pintar();
    var art = $('#p-' + id);
    var v = $('.verso', art);
    rotulo.textContent = palco.classList.contains('tela')
      ? $('h3', art).textContent.replace(/^\d+\s*/, '') + ' · ' + $('a', v).textContent.replace(' ↗', '') + ': ' + $('blockquote', v).textContent : '';
    var h = $('.hot[data-id="' + id + '"]'), r = $('.rolagem', palco);
    if (!daImagem && r.scrollWidth > r.clientWidth) r.scrollTo({ left: h.offsetLeft + h.offsetWidth / 2 - r.clientWidth / 2, behavior: calmo ? 'auto' : 'smooth' });
    if (!palco.classList.contains('tela') && innerWidth < 1100) rolar(painel);
  }
  $$('.hot').forEach(function (h) { h.addEventListener('click', function () { abrir(h.dataset.id, true); }); });
  $$('#chips .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      abrir(c.dataset.id);
      if (innerWidth >= 1100) rolar(palco);
    });
  });
  $('#prox').addEventListener('click', function () {
    var falta = ids.filter(function (i) { return vistas.indexOf(i) < 0; });
    var k = ids.indexOf(sel);
    var depois = falta.filter(function (i) { return ids.indexOf(i) > k; });
    abrir(depois[0] || falta[0] || ids[(k + 1) % ids.length]);
  });
  $('#zerar').addEventListener('click', function () {
    vistas = []; sel = null; guarda.por('casa', vistas);
    $$('.ponto').forEach(function (p) { p.hidden = true; });
    $('.vazio').hidden = false; painel.classList.remove('aberto'); rotulo.textContent = '';
    pintar();
  });
  function projetar(sim) {
    palco.classList.toggle('tela', sim);
    $('#sair').hidden = !sim;
    rotulo.textContent = '';
    document.body.style.overflow = sim ? 'hidden' : '';
    if (sim && palco.requestFullscreen) palco.requestFullscreen().catch(function () {});
    if (!sim && document.fullscreenElement) document.exitFullscreen();
  }
  $('#projetar').addEventListener('click', function () { projetar(true); });
  $('#sair').addEventListener('click', function () { projetar(false); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && palco.classList.contains('tela')) projetar(false); });
  pintar();

  /* 3. palavras */
  var lamp = $('#w-estimular .arte');
  $('.acender', lamp).addEventListener('click', function () {
    var sim = !lamp.classList.contains('acesa');
    lamp.classList.toggle('acesa', sim);
    this.textContent = sim ? 'Apagar' : 'Acender';
  });
  var TADM = { exortar: 'exortar: chamar à fidelidade', encorajar: 'encorajar: dar ânimo', consolar: 'consolar: ficar ao lado' };
  $$('[data-a]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-a]').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('.dupla').dataset.g = b.dataset.a;
      $('#t-adm').textContent = TADM[b.dataset.a];
    });
  });
  $('.dupla').dataset.g = 'exortar';
  var povo = $('#povo'), NS = 'http://www.w3.org/2000/svg';
  [[150, 150], [118, 158], [186, 158], [84, 152], [222, 154], [52, 164], [254, 166], [134, 170], [170, 172]].forEach(function (p) {
    var u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#pessoa'); u.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ') scale(.55)');
    povo.appendChild(u);
  });
  var dia = $('#dia');
  function amanhecer() {
    var v = dia.value / 100;
    var mistura = function (a, b) { return Math.round(a + (b - a) * v); };
    $('.ceu').style.fill = 'rgb(' + mistura(27, 248) + ',' + mistura(37, 196) + ',' + mistura(64, 122) + ')';
    $('#sol').style.transform = 'translateY(' + Math.round(-92 * v) + 'px)';
    $$('use', povo).forEach(function (u, k) { u.style.opacity = k < 2 + Math.round(v * 7) ? 1 : 0; });
    $('#medidor').textContent = v < 0.34 ? 'Reunir-se e animar uns aos outros.' : v < 0.7 ? 'O amor de muitos esfria: procure quem está esfriando.' : 'Tanto mais agora: todos os dias, enquanto se chama Hoje.';
  }
  dia.addEventListener('input', amanhecer);
  amanhecer();

  /* 4. fruto */
  var NOMES = $$('.chip.fr').map(function (c) { return c.textContent.replace(/^\d+\s*/, ''); }), colhidos = [];
  function colher(n) {
    if (colhidos.indexOf(n) < 0) colhidos.push(n);
    $$('[data-f="' + n + '"]').forEach(function (e) { e.classList.add(e.classList.contains('fr') ? 'luz' : 'colhido'); });
    $('#colhido').textContent = colhidos.length === 9 ? 'Um só fruto, nove faces. Dele nascem as boas obras.' : NOMES[n] + ' · ' + colhidos.length + ' de 9';
  }
  $$('.fruto, .chip.fr').forEach(function (e) { e.addEventListener('click', function () { colher(+e.dataset.f); }); });

  /* 5. Emaús */
  var passos = $$('.passo'), img = $('#em-img'), n = 0;
  function passo(k) {
    n = k;
    var p = passos[k];
    passos.forEach(function (x, i) {
      if (i === k) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current');
      if (i <= k) x.classList.add('visto');
    });
    $$('.em-texto').forEach(function (t) { t.hidden = +t.dataset.n !== k; });
    img.className = 'em-img ' + p.dataset.c.replace('emaus', '');
    var alvo = $(p.dataset.c === 'casa' ? '.i-casa' : '.i-emaus', img);
    alvo.style.transformOrigin = p.dataset.o;
    alvo.style.transform = 'scale(' + p.dataset.s + ')';
    $('#em-prox').textContent = k === passos.length - 1 ? '↺ Voltar ao começo' : 'Continuar o caminho →';
  }
  passos.forEach(function (p, k) { p.addEventListener('click', function () { passo(k); }); });
  $('#em-prox').addEventListener('click', function () { passo((n + 1) % passos.length); });
  passo(0);

  /* 6. abas */
  var abas = $$('.aba');
  abas.forEach(function (a) {
    a.addEventListener('click', function () {
      abas.forEach(function (x) {
        x.setAttribute('aria-selected', x === a);
        document.getElementById(x.getAttribute('aria-controls')).hidden = x !== a;
      });
    });
  });

  /* 7. dois ou três */
  var roda = $('.roda'), qtd = 1;
  function reunir() {
    $$('.pp', roda).forEach(function (p, k) { p.classList.toggle('on', k < qtd); });
    roda.classList.toggle('acesa', qtd >= 2);
    $('#quantos').textContent = ['Uma pessoa.', 'Dois reunidos em Seu nome: Ele está no meio.', 'Três: não precisa ser uma multidão.'][qtd - 1];
    $('#mais').textContent = qtd === 3 ? '↺ Recomeçar' : '+ uma pessoa';
  }
  $('#mais').addEventListener('click', function () { qtd = qtd % 3 + 1; reunir(); });
  reunir();

  /* 8. comparar: 100 = reunião dividida (como estava), 0 = unida */
  var corte = $('#corte'), compara = $('#compara');
  function cortar(v) {
    corte.value = v;
    compara.style.setProperty('--p', v + '%');
    $$('[data-corte]').forEach(function (b) { b.classList.toggle('on', +b.dataset.corte === (v >= 50 ? 100 : 0)); });
    $('.tag.e').style.opacity = v > 15 ? 1 : 0;
    $('.tag.d').style.opacity = v < 85 ? 1 : 0;
  }
  corte.addEventListener('input', function () { compara.classList.add('arrasta'); cortar(+corte.value); });
  $$('[data-corte]').forEach(function (b) { b.addEventListener('click', function () { compara.classList.remove('arrasta'); cortar(+b.dataset.corte); }); });
  cortar(100);

  /* 9. revisão e compromisso */
  var certos = 0, feitos = 0, total = $$('.q').length;
  $$('.q').forEach(function (q) {
    $$('.alt', q).forEach(function (b) {
      b.addEventListener('click', function () {
        if (q.dataset.ok) return;
        q.dataset.ok = 1;
        var c = q.dataset.certa;
        $$('.alt', q)[c].classList.add('certa');
        if (b.dataset.n !== c) b.classList.add('errada'); else certos++;
        $('.porque', q).hidden = false;
        feitos++;
        if (feitos === total) $('#nota-quiz').textContent = 'Você acertou ' + certos + ' de ' + total + '.';
      });
    });
  });
  var marcadas = guarda.ler('semana');
  $$('.semana input').forEach(function (i) {
    i.checked = marcadas.indexOf(i.dataset.s) >= 0;
    i.addEventListener('change', function () {
      guarda.por('semana', $$('.semana input:checked').map(function (x) { return x.dataset.s; }));
    });
  });

  /* QR */
  var qr = $('#qr');
  $('#abrir-qr').addEventListener('click', function () { qr.hidden = false; });
  $('#fechar-qr').addEventListener('click', function () { qr.hidden = true; });
  addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    qr.hidden = true;
    if (palco.classList.contains('tela')) projetar(false);
  });
})();
