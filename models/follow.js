const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Follow = sequelize.define('Follow', {
    followerId: { type: DataTypes.INTEGER, allowNull: false },
    followingId: { type: DataTypes.INTEGER, allowNull: false }
  }, {
    timestamps: true,
    indexes: [{ unique: true, fields: ['followerId', 'followingId'] }]
  });

  return Follow;
};
