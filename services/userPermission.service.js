import User from "../models/user.model.js";
import UserPermission from "../models/userPermission.model.js";
import Employee from "../models/employee.model.js"

// Employee ki grant/revoke overrides create ya update karta hai
async function setUserOverrides(employeeId, { grant, revoke }) {
    const user = await User.findOne({ employeeId });

    if (!user) {
        const error = new Error("Employee doesn't exist.");
        error.statusCode = 404;
        throw error;
    }

    let overrideDoc;

    if (user.additionalPermissions) {
        // Pehle se overrides document maujood hai — update karein
        overrideDoc = await UserPermission.findByIdAndUpdate(
            user.additionalPermissions,
            { $set: { grant: grant || [], revoke: revoke || [] } },
            { new: true, runValidators: true }
        );
    } else {
        // Pehli dafa hai — naya overrides document banayein aur User se link karein
        overrideDoc = await UserPermission.create({
            userId: user._id,
            employeeId: user.employeeId,
            grant: grant || [],
            revoke: revoke || [],
        });

        user.additionalPermissions = overrideDoc._id;
        await user.save();
    }

    return overrideDoc;
}

// Employee ki current overrides fetch karta hai (agar exist na karein to empty return karega)
async function getUserOverrides(employeeId) {
    const user = await User.findOne({ employeeId }).lean();

    if (!user) {
        const error = new Error("Employee doesn't exist.");
        error.statusCode = 404;
        throw error;
    }

    if (!user.additionalPermissions) {
        return { grant: [], revoke: [] };
    }

    const overrideDoc = await UserPermission.findById(user.additionalPermissions).lean();

    return overrideDoc || { grant: [], revoke: [] };
}

// Employee ka base Role assign/change karta hai
async function updateUserRole(employeeId, roleId) {
    if (!roleId) {
        const error = new Error("Role must be required.");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findOneAndUpdate(
        { employeeId: employeeId },
        { $set: { role: roleId } },
        { new: true, runValidators: true }
    ).populate("role", "name");

    if (!user) {
        const error = new Error("Employee doesn't exist.");
        error.statusCode = 404;
        throw error;
    }

    // Update Employee model
    await Employee.findOneAndUpdate(
        { _id: employeeId },
        { $set: { role: roleId } },
        { new: true, runValidators: true }
    );

    return user;
}

export default { setUserOverrides, getUserOverrides, updateUserRole };