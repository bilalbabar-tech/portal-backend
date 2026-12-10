import User from "../models/user.model.js";
import UserPermission from "../models/userPermission.model.js";
import "../models/role.model.js"; // ensure "Role" schema is registered for populate("role")

// Har employee ki FINAL (resolved) permissions nikalta hai:
// Base = Role se, phir Grant add karta hai, phir Revoke hata deta hai
async function getUserPermissions(user) {
  // const user = await User.findById(userId).populate("role").lean();

  if (!user) {
    const error = new Error("User nahi mila.");
    error.statusCode = 404;
    throw error;
  }

  if (!user.role) {
    const error = new Error("User ka koi role assign nahi hai.");
    error.statusCode = 403;
    throw error;
  }

  // Step A: Base permissions Role se copy karein
  const resolved = new Map(); // Map<module, Set<actions>>
  user.role.permissions.forEach((entry) => {
    resolved.set(entry.module, new Set(entry.actions));
  });

  // Step B: Agar is user ki koi overrides document hai to fetch karein
  if (user.additionalPermissions) {
    const overrides = await UserPermission.findById(user.additionalPermissions).lean();

    if (overrides) {
      // Grant — extra access jo Role mein nahi tha, wo add karein
      overrides.grant?.forEach((entry) => {
        const existing = resolved.get(entry.module) || new Set();
        entry.actions.forEach((action) => existing.add(action));
        resolved.set(entry.module, existing);
      });

      // Revoke — Role se mili hui koi specific action hata dein
      overrides.revoke?.forEach((entry) => {
        const existing = resolved.get(entry.module);
        if (existing) {
          entry.actions.forEach((action) => existing.delete(action));
        }
      });
    }
  }

  return resolved; // Map<module, Set<actions>>
}

// Map ko plain JSON mein convert karta hai — frontend ko bhejne ke liye
// e.g. { employees: ["view", "edit"], "skill-matrix": ["view"] }
function permissionsMapToObject(permissionsMap) {
  const result = {};
  permissionsMap?.forEach((actionsSet, module) => {
    result[module] = Array.from(actionsSet);
  });
  return result;
}

export default { getUserPermissions, permissionsMapToObject };