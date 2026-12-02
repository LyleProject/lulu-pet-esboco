/* Lulu Pet - esboço. Nada aqui salva ou envia dados: o formulário só monta a mensagem do WhatsApp. */
(function () {
  'use strict';

  var WHATSAPP = '5511970535405';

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
    var alvos = document.querySelectorAll('.cabecalho, .cartao, .passos li, .depo li, .beneficios li, .destaque-frase, .info li');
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
    document.querySelectorAll('.galeria__item').forEach(function (item) {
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
})();
