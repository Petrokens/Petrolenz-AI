const bcrypt = require('bcrypt');
const userRepo = require('../db/repositories/userRepository');
const roleRepo = require('../db/repositories/roleRepository');
const { pool } = require('../config/db');
const {
  MASTER_ROLE_ID,
  MASTER_ADMIN_EMAIL,
  DEFAULT_USER_ROLE_ID,
  DEFAULT_USER_ROLE_NAME,
} = require('../constants/adminSidebarAccess');

const MASTER_ROLE_NAME = 'Master';
const LEGACY_MASTER_EMAIL = 'ranjith.c96me@gmail.com';
const MASTER_PASSWORD = 'Master@123';
const MASTER_USERNAME = 'Master User';

async function ensureMasterRole() {
  const existingRole = await roleRepo.findById(MASTER_ROLE_ID);
  if (existingRole) {
    return existingRole;
  }

  return roleRepo.create({ id: MASTER_ROLE_ID, name: MASTER_ROLE_NAME });
}

async function ensureDefaultUserRole() {
  const existingRole = await roleRepo.findById(DEFAULT_USER_ROLE_ID);
  if (existingRole) {
    return existingRole;
  }

  return roleRepo.create({ id: DEFAULT_USER_ROLE_ID, name: DEFAULT_USER_ROLE_NAME });
}

/** Master role may belong only to masteradmin@petrolenz.com. */
async function demoteOtherMasterUsers() {
  const { rowCount } = await pool.query(
    `UPDATE users
     SET role_id = $1,
         refresh_token = NULL,
         refresh_token_expires = NULL,
         updated_at = NOW()
     WHERE role_id = $2
       AND lower(email) <> $3`,
    [DEFAULT_USER_ROLE_ID, MASTER_ROLE_ID, MASTER_ADMIN_EMAIL]
  );
  if (rowCount > 0) {
    console.log(`Demoted ${rowCount} non-masteradmin account(s) off Master role`);
  }
}

async function ensureMasterUser() {
  await ensureMasterRole();
  await ensureDefaultUserRole();
  await demoteOtherMasterUsers();

  const email = MASTER_ADMIN_EMAIL.toLowerCase();
  const hashedPassword = await bcrypt.hash(MASTER_PASSWORD, 10);
  const existingUser =
    (await userRepo.findByEmail(email)) ||
    (await userRepo.findByEmail(LEGACY_MASTER_EMAIL));

  if (existingUser) {
    const sameEmail = existingUser.email === email;
    const samePassword = await bcrypt.compare(MASTER_PASSWORD, existingUser.password);
    const sameRole = existingUser.role_id === MASTER_ROLE_ID;
    if (sameEmail && samePassword && sameRole) {
      console.log(`Master user already exists: ${email}`);
      return existingUser;
    }

    const updated = await userRepo.updateByUserId(existingUser.user_id, {
      username: MASTER_USERNAME,
      email,
      password: hashedPassword,
      role_id: MASTER_ROLE_ID,
      refresh_token: null,
      refresh_token_expires: null,
    });
    console.log(`Master user updated: ${email}`);
    return updated;
  }

  const user = await userRepo.create({
    username: MASTER_USERNAME,
    email,
    password: hashedPassword,
    role_id: MASTER_ROLE_ID,
  });

  console.log(`Master user created: ${email}`);
  return user;
}

module.exports = ensureMasterUser;
