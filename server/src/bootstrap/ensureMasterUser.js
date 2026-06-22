const bcrypt = require('bcrypt');
const userRepo = require('../db/repositories/userRepository');
const roleRepo = require('../db/repositories/roleRepository');

const MASTER_ROLE_ID = 1;
const MASTER_ROLE_NAME = 'Master';
const MASTER_EMAIL = 'ranjith.c96me@gmail.com';
const MASTER_PASSWORD = '12345678';
const MASTER_USERNAME = 'Master User';

async function ensureMasterRole() {
  const existingRole = await roleRepo.findById(MASTER_ROLE_ID);
  if (existingRole) {
    return existingRole;
  }

  return roleRepo.create({ id: MASTER_ROLE_ID, name: MASTER_ROLE_NAME });
}

async function ensureMasterUser() {
  await ensureMasterRole();

  const existingUser = await userRepo.findByEmail(MASTER_EMAIL.toLowerCase());
  if (existingUser) {
    console.log(`Master user already exists: ${MASTER_EMAIL}`);
    return existingUser;
  }

  const hashedPassword = await bcrypt.hash(MASTER_PASSWORD, 10);
  const user = await userRepo.create({
    username: MASTER_USERNAME,
    email: MASTER_EMAIL.toLowerCase(),
    password: hashedPassword,
    role_id: MASTER_ROLE_ID,
  });

  console.log(`Master user created: ${MASTER_EMAIL}`);
  return user;
}

module.exports = ensureMasterUser;
