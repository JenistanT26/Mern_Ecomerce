import HandleError from "./handleError.js";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export const verifyUser = async (req, res, next) => {
    // Middleware logic to verify user authentication
    const token = req.cookies.token 
    // console.log("Verifying user with token:", token);
    if (!token) {
        return next(new HandleError("Access denied please login to access", 401));
    }
    const decodedData = jwt.verify(token, process.env.JWT_SECRET);
    // console.log("Decoded data:", decodedData);
    req.user = await User.findById(decodedData.id);
    next()
}

//["admin","superadmin"]
//["user"]
export const rolebasedAccess = (...roles) => {
    return (req, res, next) => {
        if(!roles.includes(req.user.role)){
            return next(new HandleError(`Role: ${req.user.role} is not allowed to access this resource`,403));
        }
        next();
    }
}