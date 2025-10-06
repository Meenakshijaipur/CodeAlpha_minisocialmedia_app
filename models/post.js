const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Post = sequelize.define('Post', {
    content: { type: DataTypes.TEXT, allowNull: false }
  }, {
    timestamps: true
  });

  return Post;
};
