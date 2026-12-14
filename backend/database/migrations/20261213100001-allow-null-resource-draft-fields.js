'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.changeColumn("resources", "description", { type: Sequelize.TEXT, allowNull: true }, { transaction });
      await queryInterface.changeColumn("resources", "type", { type: Sequelize.STRING(20), allowNull: true }, { transaction });
      await queryInterface.changeColumn("resources", "topic", { type: Sequelize.STRING(100), allowNull: true }, { transaction });
      await queryInterface.changeColumn("resources", "difficulty", { type: Sequelize.STRING(20), allowNull: true }, { transaction });
      await queryInterface.changeColumn("resources", "url", { type: Sequelize.STRING(500), allowNull: true }, { transaction });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkUpdate("resources", { description: "Pendiente de completar" }, { description: null }, { transaction });
      await queryInterface.bulkUpdate("resources", { type: "link" }, { type: null }, { transaction });
      await queryInterface.bulkUpdate("resources", { topic: "Sin categoría" }, { topic: null }, { transaction });
      await queryInterface.bulkUpdate("resources", { difficulty: "beginner" }, { difficulty: null }, { transaction });
      await queryInterface.bulkUpdate("resources", { url: "https://" }, { url: null }, { transaction });

      await queryInterface.changeColumn("resources", "description", { type: Sequelize.TEXT, allowNull: false }, { transaction });
      await queryInterface.changeColumn("resources", "type", { type: Sequelize.STRING(20), allowNull: false }, { transaction });
      await queryInterface.changeColumn("resources", "topic", { type: Sequelize.STRING(100), allowNull: false }, { transaction });
      await queryInterface.changeColumn("resources", "difficulty", { type: Sequelize.STRING(20), allowNull: false }, { transaction });
      await queryInterface.changeColumn("resources", "url", { type: Sequelize.STRING(500), allowNull: false }, { transaction });
    });
  },
};
