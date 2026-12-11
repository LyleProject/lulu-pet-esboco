/* Lulu Pet: escolhe a versão do site (normal, Natal ou Ano Novo) pela data, no horário de Brasília.
   Para ver uma versão fora da época: ?previa=normal, ?previa=natal ou ?previa=ano-novo */
(function () {
  'use strict';
  var versoes = ['normal', 'natal', 'ano-novo'];
  var pedido = /[?&]previa=([a-z-]+)/.exec(window.location.search);
  var tema = pedido && versoes.indexOf(pedido[1]) !== -1 ? pedido[1] : '';
  if (!tema) {
    // Data pelo horário de Brasília, para todo mundo ver a mesma decoração no mesmo dia
    var mes, dia;
    try {
      var partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      for (var i = 0; i < partes.length; i++) {
        if (partes[i].type === 'month') mes = Number(partes[i].value);
        if (partes[i].type === 'day') dia = Number(partes[i].value);
      }
    } catch (e) { /* navegador antigo: usa o relógio do aparelho */ }
    if (!mes || !dia) { var hoje = new Date(); mes = hoje.getMonth() + 1; dia = hoje.getDate(); }
    if ((mes === 11 && dia >= 20) || (mes === 12 && dia <= 25)) tema = 'natal';        // 20/11 a 25/12
    else if (mes === 12 && dia >= 26) tema = 'ano-novo';                               // 26/12 a 31/12
    else tema = 'normal';
  }
  document.documentElement.setAttribute('data-tema', tema);
})();
