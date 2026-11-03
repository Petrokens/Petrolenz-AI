const userAdminAccessRepo = require('../db/repositories/userAdminAccessRepository');
const { MASTER_ADMIN_EMAIL } = require('../constants/adminSidebarAccess');

async function ensureUserAdminAccess() {
  await userAdminAccessRepo.ensureTable();
  await userAdminAccessRepo.ensureMasterAdminGrants();
  console.log(`User admin sidebar access ensured for ${MASTER_ADMIN_EMAIL}`);
}

module.exports = ensureUserAdminAccess;
