/* Lulu Pet: escolhe a versão do site (normal, Natal ou Ano Novo) pela data de quem visita.
   Para ver uma versão fora da época: ?previa=normal, ?previa=natal ou ?previa=ano-novo */
(function () {
  'use strict';
  var versoes = ['normal', 'natal', 'ano-novo'];
  var pedido = /[?&]previa=([a-z-]+)/.exec(window.location.search);
  var tema = pedido && versoes.indexOf(pedido[1]) !== -1 ? pedido[1] : '';
  if (!tema) {
    var hoje = new Date();
    var mes = hoje.getMonth() + 1;
    var dia = hoje.getDate();
    if ((mes === 11 && dia >= 20) || (mes === 12 && dia <= 25)) tema = 'natal';        // 20/11 a 25/12
    else if (mes === 12 && dia >= 26) tema = 'ano-novo';                               // 26/12 a 31/12
    else tema = 'normal';
  }
  document.documentElement.setAttribute('data-tema', tema);
})();
