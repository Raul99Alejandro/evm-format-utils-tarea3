'use strict';

// Utilidades de formato para la interfaz.

function shortenAddress(a) {
  return a.substring(0, 6) + '...' + a.substring(a.length - 4);
}

function formatToken(amount, decimals, symbol) {
  var n = parseInt(amount) / Math.pow(10, decimals);
  var s = n.toString();
  if (s.indexOf('.') > -1) {
    var parts = s.split('.');
    s = parts[0] + '.' + parts[1].substring(0, 4);
  }
  return symbol ? s + ' ' + symbol : s;
}

module.exports = { shortenAddress, formatToken };
