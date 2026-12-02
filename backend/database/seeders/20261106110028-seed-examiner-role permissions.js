'use strict';

module.exports = {
  async up(queryInterface) {
    const [permissions] = await queryInterface.sequelize.query("SELECT id FROM permissions WHERE code = 'users:read'");

    await queryInterface.bulkInsert("role_permissions", [
      { role_id: 5, permission_id: permissions[0].id },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("role_permissions", { role_id: [5] });
  },
};