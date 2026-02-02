const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  RoleId: {
    type: String,
    required: true,
    unique: true
  },
  RoleName: {
    type: String,
    required: true
  },
  Description: {
    type: String,
    required: true
  },
  Permissions: [{
    type: String
  }]
});

module.exports = mongoose.model('Role', roleSchema, 'Roles');
