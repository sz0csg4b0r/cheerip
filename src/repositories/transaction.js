'use strict';

const { sequelize } = require('../models');

/**
 * A service ezen keresztül indít tranzakciót, így nem kell közvetlenül
 * a Sequelize példányt ismernie. A callback hibája rollbacket okoz.
 */
function runInTransaction(fn) {
  return sequelize.transaction((transaction) => fn(transaction));
}

module.exports = { runInTransaction };
