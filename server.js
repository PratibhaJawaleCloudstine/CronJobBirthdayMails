const cds = require('@sap/cds');

cds.on('served', () => {
  console.log("🚀 CAP services served, starting scheduler...");
  require('./srv/birthdayScheduler')();
});

module.exports = cds.server;
