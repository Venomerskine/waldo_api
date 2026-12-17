import jwt from "jsonwebtoken";

export const authenticateUser = (req, res, next) => {
    try {
        // console.log("Cookie: ", req.cookies)
        const token = req.cookies.token;

        // console.log("Token in middleware: ", token)

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        };

        const decode = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = {
            id:  decode.sub
        };

        next()

    } catch (err) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired session"
        });
    }
};


export const optionalAuthenticateUser = (req, res, next) => {
    try {
        const token = req.cookies?.token;

        // No cookie: continue as a guest
        if (!token) {
            req.user = null;
            return next();
        }

        // Cookie exists: verify it
        const decode = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = {
            id: decode.sub
        };

        next();

    } catch (err) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired session"
        });
    }
};
