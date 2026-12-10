import Employee from "../models/employee.model.js";
import Role from "../models/role.model.js";

async function getAllRoles(portal) {
    return Role.find().sort({ name: 1 }).lean();
}

async function createRole({ name, permissions }) {
    const existing = await Role.findOne({ name: name.trim() });
    if (existing) {
        const error = new Error("Role already exist.");
        error.statusCode = 400;
        throw error;
    }

    return Role.create({ name: name.trim(), permissions: permissions || [] });
}

async function updateRole(roleId, { name, permissions }) {
    const role = await Role.findById(roleId);
    if (!role) {
        const error = new Error("Role doesn't find.");
        error.statusCode = 404;
        throw error;
    }

    if (role.isSystemRole) {
        const error = new Error("System role is can't editable.");
        error.statusCode = 403;
        throw error;
    }

    role.name = name?.trim() || role.name;
    role.permissions = permissions ?? role.permissions;
    await role.save();

    return role;
}

async function deleteRole(roleId) {
    const role = await Role.findById(roleId);
    if (!role) {
        const error = new Error("Role doesn't exist.");
        error.statusCode = 404;
        throw error;
    }

    if (role.isSystemRole) {
        const error = new Error("System role is can't delete.");
        error.statusCode = 403;
        throw error;
    }

    await role.deleteOne();
    return { deleted: true };
}

async function getManagerByDepartSt(stId, deptId) {
    const employees = await Employee.find({ station: stId, department: deptId })
        .populate("role", "name");
    if (employees.length <= 0) {
        const error = new Error("There is no any manager of this department.");
        error.statusCode = 404;
        throw error;
    }

    const managers = employees.filter((e) =>
        e.role.name.toLowerCase().includes('manager')
    );

    return { managers };
}

export default { getAllRoles, createRole, updateRole, deleteRole, getManagerByDepartSt };