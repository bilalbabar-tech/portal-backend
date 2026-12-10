import userPermissionService from "../services/userPermission.service.js";

async function getOverrides(req, res) {
    try {
        const { employeeId } = req.params;
        const result = await userPermissionService.getUserOverrides(employeeId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Permissions fetch nahi ho sakin.",
        });
    }
}

async function updateOverrides(req, res) {
    try {
        const { employeeId } = req.params;
        const { grant, revoke } = req.body;

        const result = await userPermissionService.setUserOverrides(employeeId, { grant, revoke });

        return res.status(200).json({
            success: true,
            message: "Permissions has been updated.",
            data: result,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Permissoins updation failed. Try again",
        });
    }
}

async function updateUserRole(req, res) {
    try {
        const { employeeId } = req.params;
        const { roleId } = req.body;

        const result = await userPermissionService.updateUserRole(employeeId, roleId);

        return res.status(200).json({
            success: true,
            message: "Employee ka role update ho gaya.",
            data: result,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Role assign nahi ho saka.",
        });
    }
}

export default { getOverrides, updateOverrides, updateUserRole };