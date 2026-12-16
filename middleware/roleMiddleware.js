// Role-based authorization middleware
const authorize = (...allowedRoles) => {
    return (req, res, next) => {

        // Check whether the user has the required role
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied. You do not have permission."
            });
        }

        // Allow the request to continue
        next();
    };
};

module.exports = authorize;