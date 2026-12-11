/* Lulu Pet. Nada aqui salva ou envia dados: o formulário só monta a mensagem do WhatsApp. */
(function () {
  'use strict';

  var WHATSAPP = '5511970535405';

  /* ---------- Promoções com data para acabar ----------
     A seção começa com "hidden" no HTML e só aparece até o dia do data-fim (AAAA-MM-DD), no horário de Brasília. */
  function hojeEmBrasilia() {
    var ano, mes, dia;
    try {
      var partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      for (var i = 0; i < partes.length; i++) {
        if (partes[i].type === 'year') ano = Number(partes[i].value);
        if (partes[i].type === 'month') mes = Number(partes[i].value);
        if (partes[i].type === 'day') dia = Number(partes[i].value);
      }
    } catch (e) { /* navegador antigo: usa o relógio do aparelho */ }
    if (!ano || !mes || !dia) { var agora = new Date(); ano = agora.getFullYear(); mes = agora.getMonth() + 1; dia = agora.getDate(); }
    return ano + '-' + (mes < 10 ? '0' : '') + mes + '-' + (dia < 10 ? '0' : '') + dia;
  }
  var hojeBR = hojeEmBrasilia();
  document.querySelectorAll('[data-fim]').forEach(function (secao) {
    var fim = secao.getAttribute('data-fim');
    if (/^\d{4}-\d{2}-\d{2}$/.test(fim) && hojeBR <= fim) secao.hidden = false;
  });

  /* ---------- Menu do celular ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');

  function fecharMenu() {
    menu.classList.remove('aberto');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menu');
  }
  menuBtn.addEventListener('click', function () {
    var abrir = !menu.classList.contains('aberto');
    menu.classList.toggle('aberto', abrir);
    menuBtn.setAttribute('aria-expanded', String(abrir));
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) fecharMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') fecharMenu();
  });

  /* ---------- Formulário de agendamento ---------- */
  var form = document.getElementById('form-agendar');
  var campoEndereco = document.getElementById('campo-endereco');
  var previa = document.getElementById('previa');
  var f = form.elements;

  function limpo(v) {
    return String(v || '').replace(/\s+/g, ' ').trim();
  }
  function marcado(nome) {
    var el = form.querySelector('input[name="' + nome + '"]:checked');
    return el ? el.value : '';
  }

  function dados() {
    return {
      pet: limpo(f.pet.value),
      raca: limpo(f.raca.value),
      porte: marcado('porte'),
      servico: f.servico.value,
      leva: marcado('leva'),
      endereco: limpo(f.endereco.value),
      nome: limpo(f.nome.value),
      pagamento: limpo(f.pagamento.value)
    };
  }

  // Mesmo formato da resposta automática do WhatsApp da Lulu Pet (as 7 informações).
  function montarMensagem(d, vazio) {
    var v = vazio || '';
    var racaPorte = [d.raca, d.porte].filter(Boolean).join(' - ');
    var endereco = d.leva === 'Sim' ? (d.endereco || v) : (d.leva === 'Não' ? 'Vou levar até vocês' : v);
    return [
      'Olá! Quero agendar pelo site 🐾',
      'Nome do pet: ' + (d.pet || v),
      'Raça e porte: ' + (racaPorte || v),
      'Tipo de serviço: ' + (d.servico || v),
      'Necessita de leva e traz? ' + (d.leva || v),
      'Endereço: ' + endereco,
      'Seu nome: ' + (d.nome || v),
      'Forma de pagamento: ' + (d.pagamento || (vazio ? v : 'A combinar'))
    ].join('\n');
  }

  function atualizarEndereco() {
    var precisa = marcado('leva') === 'Sim';
    campoEndereco.hidden = !precisa;
    f.endereco.required = precisa;
    if (!precisa) mostrarErro(f.endereco, 'erro-endereco', '');
  }

  function atualizarPrevia() {
    previa.textContent = montarMensagem(dados(), '…');
  }

  function mostrarErro(campo, idErro, msg) {
    document.getElementById(idErro).textContent = msg;
    if (campo && campo.classList) {
      campo.classList.toggle('invalido', !!msg);
      if (msg) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
    }
  }

  function validar(d) {
    var primeiro = null;
    function checar(ok, campo, idErro, msg) {
      mostrarErro(campo, idErro, ok ? '' : msg);
      if (!ok && !primeiro) primeiro = campo;
    }
    checar(d.pet.length >= 2, f.pet, 'erro-pet', 'Conta pra gente o nome do seu pet.');
    checar(!!d.porte, form.querySelector('input[name="porte"]'), 'erro-porte', 'Escolha o porte do seu pet.');
    checar(!!d.servico, f.servico, 'erro-servico', 'Escolha o serviço que você quer agendar.');
    checar(!!d.leva, form.querySelector('input[name="leva"]'), 'erro-leva', 'Diga se precisa do leva e traz.');
    if (d.leva === 'Sim') {
      checar(d.endereco.length >= 6, f.endereco, 'erro-endereco', 'Informe o endereço para a gente buscar seu pet.');
    }
    checar(d.nome.length >= 2, f.nome, 'erro-nome', 'Informe o seu nome.');
    return primeiro;
  }

  form.addEventListener('input', function () { atualizarEndereco(); atualizarPrevia(); });
  form.addEventListener('change', function () { atualizarEndereco(); atualizarPrevia(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = dados();
    var erro = validar(d);
    if (erro) { erro.focus(); return; }
    var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(montarMensagem(d));
    var janela = window.open(url, '_blank');
    if (janela) { janela.opener = null; } else { window.location.href = url; } // se o navegador bloquear a nova aba, abre na mesma
  });

  /* Links "Agendar este serviço": já deixam o serviço escolhido no formulário */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-servico], [data-leva]');
    if (!link) return;
    if (link.dataset.servico) f.servico.value = link.dataset.servico;
    if (link.dataset.leva) {
      var r = form.querySelector('input[name="leva"][value="' + link.dataset.leva + '"]');
      if (r) r.checked = true;
    }
    atualizarEndereco();
    atualizarPrevia();
    setTimeout(function () { f.pet.focus({ preventScroll: true }); }, 600);
  });

  atualizarEndereco();
  atualizarPrevia();

  /* ---------- Aparecer ao rolar ---------- */
  var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !semMovimento) {
    var alvos = document.querySelectorAll('.cabecalho, .cartao, .passos li, .depo li, .beneficios li, .destaque-frase, .info li, .avisos li, .ad, .ad2, .quem__foto, .formacao li, .escola__quadro, .escola__oque, .escola__cartao, .fogos__dicas li');
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('rv--ok');
        obs.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    alvos.forEach(function (el, i) {
      el.classList.add('rv');
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      obs.observe(el);
    });
    // segurança: se algo impedir o observador, mostra tudo depois de um tempo
    setTimeout(function () {
      alvos.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('rv--ok'); });
    }, 2500);
  }

  /* ---------- Lightbox da galeria ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbWebp = document.getElementById('lightbox-webp');
  var lbLegenda = document.getElementById('lightbox-legenda');

  if (lb && typeof lb.showModal === 'function') {
    document.querySelectorAll('.galeria__item, .ad2__item, .promo__item').forEach(function (item) {
      item.addEventListener('click', function () {
        var base = item.dataset.full;
        lbWebp.srcset = base + '.webp';
        lbImg.width = Number(item.dataset.w);
        lbImg.height = Number(item.dataset.h);
        lbImg.src = base + '.jpg';
        lbImg.alt = item.querySelector('img').alt;
        lbLegenda.textContent = item.dataset.legenda || '';
        lb.showModal();
      });
    });
    lb.querySelector('.lightbox__fechar').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  /* ---------- Antes e depois (barra de arrastar) ---------- */
  document.querySelectorAll('[data-ad]').forEach(function (ad) {
    var barra = ad.querySelector('.ad__barra');
    var pos = 50;
    var arrastando = false;
    var mexeu = false;      // a pessoa já usou a barra
    var inicioX = 0;

    function definir(v) {
      pos = Math.max(0, Math.min(100, v));
      var n = Math.round(pos);
      ad.style.setProperty('--pos', pos + '%');
      barra.setAttribute('aria-valuenow', String(n));
      barra.setAttribute('aria-valuetext', n + '% antes, ' + (100 - n) + '% depois');
    }
    function pelaPosicao(e) {
      var r = ad.getBoundingClientRect();
      definir((e.clientX - r.left) / r.width * 100);
    }

    ad.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      arrastando = true;
      mexeu = true;
      inicioX = e.clientX;
      try { ad.setPointerCapture(e.pointerId); } catch (erro) { /* sem captura, segue normal */ }
      // No mouse a barra já vai para o clique. No toque, espera o dedo andar para o lado,
      // assim quem só está rolando a página não mexe na barra sem querer.
      if (e.pointerType === 'mouse') pelaPosicao(e);
    });
    ad.addEventListener('pointermove', function (e) {
      if (!arrastando) return;
      if (e.pointerType !== 'mouse' && Math.abs(e.clientX - inicioX) < 4) return;
      pelaPosicao(e);
    });
    ad.addEventListener('pointerup', function (e) {
      if (arrastando && e.pointerType !== 'mouse' && Math.abs(e.clientX - inicioX) < 4) pelaPosicao(e); // toque simples
      arrastando = false;
    });
    ad.addEventListener('pointercancel', function () { arrastando = false; });
    ad.addEventListener('dragstart', function (e) { e.preventDefault(); });

    barra.addEventListener('keydown', function (e) {
      var passo = e.shiftKey ? 10 : 2;
      var novo = null;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') novo = pos - passo;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') novo = pos + passo;
      else if (e.key === 'PageDown') novo = pos - 10;
      else if (e.key === 'PageUp') novo = pos + 10;
      else if (e.key === 'Home') novo = 0;
      else if (e.key === 'End') novo = 100;
      if (novo === null) return;
      e.preventDefault();
      mexeu = true;
      definir(novo);
    });

    // Na primeira vez que aparece, a barra vai e volta de leve para mostrar que dá para arrastar
    if ('IntersectionObserver' in window && !semMovimento) {
      var visto = new IntersectionObserver(function (entradas) {
        if (!entradas[0].isIntersecting) return;
        visto.disconnect();
        var t0 = null;
        var duracao = 1700;
        function quadro(t) {
          if (mexeu) return;
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / duracao);
          definir(50 + 13 * Math.sin(p * Math.PI * 2));
          if (p < 1) window.requestAnimationFrame(quadro); else definir(50);
        }
        setTimeout(function () { window.requestAnimationFrame(quadro); }, 500);
      }, { threshold: 0.6 });
      visto.observe(ad);
    }
  });

  /* ---------- Prévia das versões (normal, Natal, Ano Novo) ---------- */
  var pt = document.getElementById('previa-tema');
  if (pt) {
    var ptAbrir = pt.querySelector('.previa-tema__abrir');
    var ptOpcoes = document.getElementById('previa-tema-opcoes');
    var temaAtual = document.documentElement.getAttribute('data-tema') || 'normal';
    function ptMostrar(abrir) {
      ptOpcoes.hidden = !abrir;
      ptAbrir.setAttribute('aria-expanded', String(abrir));
    }
    ptAbrir.addEventListener('click', function () { ptMostrar(ptOpcoes.hidden); });
    ptOpcoes.querySelectorAll('button').forEach(function (b) {
      if (b.dataset.previa === temaAtual) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () {
        window.location.href = window.location.pathname + '?previa=' + b.dataset.previa;
      });
    });
    document.addEventListener('click', function (e) { if (!pt.contains(e.target)) ptMostrar(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ptMostrar(false); });
  }

  /* ---------- Mapa do Google: só carrega quando a pessoa pede (sem cookies do Google antes disso) ---------- */
  var mapa = document.getElementById('mapa');
  var mapaBtn = document.getElementById('mapa-abrir');
  if (mapa && mapaBtn) {
    mapaBtn.addEventListener('click', function () {
      var fr = document.createElement('iframe');
      fr.title = 'Mapa: Lulu Pet em Franco da Rocha';
      fr.referrerPolicy = 'no-referrer-when-downgrade';
      fr.src = mapa.dataset.src;
      mapa.innerHTML = '';
      mapa.appendChild(fr);
    });
  }

  /* ---------- Ano do rodapé sempre atual ---------- */
  var ano = document.getElementById('ano');
  if (ano) {
    try { ano.textContent = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', year: 'numeric' }).format(new Date()); }
    catch (e) { ano.textContent = String(new Date().getFullYear()); }
    var anoNovo = document.getElementById('ano-novo');
    if (anoNovo) anoNovo.textContent = String(Number(ano.textContent) + 1);  // faixa de Ano Novo: sempre o ano que vem
  }

  /* ---------- Links que levam a uma dúvida e já abrem a resposta ---------- */
  function abrirDuvida(id) {
    var alvo = document.getElementById(id);
    if (alvo && alvo.tagName === 'DETAILS') alvo.open = true;
  }
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-abre]');
    if (link) abrirDuvida(link.dataset.abre);
  });
  if (window.location.hash === '#cromoterapia') abrirDuvida('duvida-cromoterapia');
})();
