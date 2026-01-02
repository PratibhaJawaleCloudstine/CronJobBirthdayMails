module.exports = cds.service.impl(async function () {

  const { Employees } = this.entities;

  this.before('CREATE', Employees, req => {
    if (!req.data.email) {
      req.error(400, 'Email is mandatory');
    }
  });

});
