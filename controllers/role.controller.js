import roleService from "../services/role.service.js";

async function getAllRoles(req, res) {
    try {
        const roles = await roleService.getAllRoles();
        return res.status(200).json({ success: true, data: roles });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to role fetch.",
        });
    }
}

async function createRole(req, res) {
    try {
        const role = await roleService.createRole(req.body);
        return res.status(201).json({
            success: true,
            message: "Role successfully created.",
            data: role,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to role create.",
        });
    }
}

async function updateRole(req, res) {
    try {
        const { roleId } = req.params;
        const role = await roleService.updateRole(roleId, req.body);
        return res.status(200).json({
            success: true,
            message: "Role successfully updated.",
            data: role,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to role update.",
        });
    }
}

async function deleteRole(req, res) {
    try {
        const { roleId } = req.params;
        await roleService.deleteRole(roleId);
        return res.status(200).json({
            success: true,
            message: "Role successfully deleted.",
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to role delete.",
        });
    }
}

async function getManagerByDepartSt(req, res) {
    try {
        const { stId, deptId } = req.params;
        const {managers} = await roleService.getManagerByDepartSt(stId, deptId);
        return res.status(200).json({
            success: true,
            data: managers
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch managers.",
        });
    }
}

export default { getAllRoles, createRole, updateRole, deleteRole, getManagerByDepartSt };