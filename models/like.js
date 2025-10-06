const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Like = sequelize.define('Like', {
    userId: { type: DataTypes.INTEGER, allowNull: false },
    postId: { type: DataTypes.INTEGER, allowNull: false }
  }, {
    timestamps: true,
    indexes: [{ unique: true, fields: ['userId', 'postId'] }]
  });

  return Like;
};
