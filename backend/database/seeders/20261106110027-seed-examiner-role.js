'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert("roles", [
      { id: 5, name: "examiner", description: "Examinador: solo puede consultar los usuarios" },
    ]);

    if (queryInterface.sequelize.getDialect() === "postgres") {
      await queryInterface.sequelize.query(`
        SELECT setval(
          pg_get_serial_sequence('public.roles', 'id'),
          COALESCE((SELECT MAX(id) FROM public.roles), 0) + 1,
          false
        );
      `);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("roles", { id: [5] });
  },
};