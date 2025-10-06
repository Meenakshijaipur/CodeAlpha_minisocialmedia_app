const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    displayName: { type: DataTypes.STRING, allowNull: false, defaultValue: '' },
    bio: { type: DataTypes.TEXT, defaultValue: '' },
    passwordHash: { type: DataTypes.STRING, allowNull: false }
  }, {
    timestamps: true
  });

  // Instance method to set password
  User.prototype.setPassword = async function(password) {
    this.passwordHash = await bcrypt.hash(password, 10);
  };

  User.prototype.validatePassword = async function(password) {
    return bcrypt.compare(password, this.passwordHash);
  };

  // Hide sensitive fields in toJSON
  User.prototype.toJSON = function () {
    const values = Object.assign({}, this.get());
    delete values.passwordHash;
    return values;
  };

  return User;
};
