import User from "../models/userModel.js"
import HandleError from "../helper/handleError.js";
import { sendToken } from "../helper/jwtToken.js";
import { sendEmail } from "../helper/sendEmail.js";
import crypto from "crypto";


//user registration
export const registerUser = async (req,res,next) =>{
    const {name,email,password} = req.body;
    if(!name || !email || !password){
        return next(new HandleError("Name , email and password are required",400));
    }
    const user = await User.create({
        name,email,password,
        avatar:{
            public_id: "this is a sample id",
            url: "profilepicUrl",
    }})
    // const token = user.getJWTToken();
    // res.status(201).json({
    //     success: true,
    //     message: "User registered successfully",
    //     user,
    //     token,
    // });
    sendToken(user,201,res);
}

//user login
export const LoginUser = async (req,res,next) =>{
    const {email,password} = req.body;
    if(!email || !password){
        return next(new HandleError("Email or password cannot be empty",400));
    }
    const user = await User.findOne({email}).select("+password");
    if(!user){
        return next(new HandleError("Invalid email or password",401));
    }
    const isValidPassword = await user.verifyPassword(password);
    if(!isValidPassword){
        return next(new HandleError("Invalid email or password",401));
    }

    // res.json({
    //     success:true,
    //     user
    // })
    sendToken(user,200,res);
}


//user logout
export const logout = async (req,res,next) =>{
    const options = {
        expires: new Date(Date.now()),
        httpOnly: true,
    }
    res.status(200).cookie("token", null, options).json({
        success: true,
        message: "Logged out successfully"
    });
}

//resetpassword
// export const resetPassword = async (req, res , next) => {
//     const { email } =req.body;
//     // console.log("Reset password request for email:", email);
//     const user = await User.findOne({ email });
//     if(!user){
//         return next(new HandleError("User not found with this email",404));
//     }
//     let resetToken;
//     try{
//         resetToken = await user.createPasswordResetToken();
//         // console.log(resetToken)
//         await user.save({validateBeforeSave:false});
//     }catch(err){
//         return next(new HandleError(err.message,500));
//     }
//     const resetPasswordUrl = `${req.protocol}://${req.get("host")}/password/reset/${resetToken}`;
//     // console.log(resetPasswordUrl);
//     const message = `reset your password by clicking on the link below:\n\n ${resetPasswordUrl} \n\nThe link is valid for 30 minutes \n\n If you have not requested this email, please ignore it.`
//     try{
//         await sendEmail({
//             email: user.email,
//             subject: `Ecommerce Password Recovery`,
//             message,
//         });
//         res.status(200).json({
//             success:true,
//             message: `Email sent to ${user.email} successfully`,
//         });
//     }catch(err){
//         console.log(err);
//         user.resetPasswordToken = undefined;
//         user.resetPasswordExpire = undefined;
//         await user.save({validateBeforeSave:false});
//         return next(new HandleError(err.message,500));
//     }
// }

//forgot password
export const forgetPassword = async (req, res , next) => {
    const { email } =req.body;
    // console.log("Reset password request for email:", email);
    const user = await User.findOne({ email });
    if(!user){
        return next(new HandleError("User not found with this email",404));
    }
    let resetToken;
    try{
        resetToken = await user.createPasswordResetToken();
        // console.log(resetToken)
        await user.save({validateBeforeSave:false});
    }catch(err){
        return next(new HandleError(err.message,500));
    }
    const resetPasswordUrl = `${req.protocol}://${req.get("host")}/api/v1/reset/${resetToken}`;
    // console.log(resetPasswordUrl);
    const message = `reset your password by clicking on the link below:\n\n ${resetPasswordUrl} \n\nThe link is valid for 30 minutes \n\n If you have not requested this email, please ignore it.`

    const messagehtmtl = `
     <div style="font-family: Arial, sans-serif; line-height: 1.6; padding: 20px; background-color: #f9f9f9;">
        <div style="max-width: 600px; margin: auto; background-color: #ffffff; padding: 20px; border-radius: 5px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
            <h2 style="color: #333333;">Password Reset Request</h2>
            <p>Dear User,</p>
            <p>We received a request to reset your password. Click the button below to reset it:</p>
            <a href="${resetPasswordUrl}" style="display: inline-block; padding: 10px 20px; margin: 20px 0; font-size: 16px; color: #ffffff; background-color: #007BFF; text-decoration: none; border-radius: 5px;">Reset Password</a>
            <p style="color: #ce0d0d;">This link is valid for 30 minutes.</p>
            <p>If you did not request a password reset, please ignore this email.</p>
            <p>Best regards,<br/>Ecommerce Team</p>
        </div>
     </div>
    `
    try{
        await sendEmail({
            email: user.email,
            subject: `Ecommerce Password Recovery`,
            message,
            htmlmessage : messagehtmtl,
        });
        res.status(200).json({
            success:true,
            message: `Email sent to ${user.email} successfully`,
        });
    }catch(err){
        console.log(err);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save({validateBeforeSave:false});
        return next(new HandleError(err.message,500));
    }
}

//reset password
export const resetPassword = async (req, res, next) => {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    // console.log("Reset Password Token:", resetPasswordToken);
    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() },
    });
    if(!user){
        return next(new HandleError("Reset password token is invalid or has been expired",400));
    }
    const { password , confirmPassword} = req.body;
    if(password !== confirmPassword){
        return next(new HandleError("Password and confirm password do not match",400));
    }
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    sendToken(user,200,res);
}


//get user profile
export const profile = async (req, res, next) => {
    const user = await User.findById(req.user.id);
    res.status(200).json({
        success: true,
        user,
    });
}


//update password
export const updatePassword = async (req, res, next) => {
    const { oldPassword, newPassword, confirmNewPassword } = req.body;
    // console.log(oldPassword, newPassword, confirmNewPassword);
    const user = await User.findById(req.user.id).select("+password");
    const isValidOldPassword = await user.verifyPassword(oldPassword);
    if(!isValidOldPassword){
        return next(new HandleError("Old password is incorrect",400));
    }
    if(newPassword !== confirmNewPassword){
        return next(new HandleError("New password and confirm new password do not match",400));
    }
    user.password = newPassword;
    await user.save();
    sendToken(user,200,res);
}

//update profile
export const updateProfile = async (req, res, next) => {
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { name, email }, { new: true ,runValidators: true});
    res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        user,
    });
    
}

export const getUsers = async (req,res) => {
    const users = await User.find();
    res.status(200).json({
        success: true,
        users
    })
}

export const getSingleUser = async (req, res ,next) =>{
    const id=req.params.id;
    const user= await User.findById(id);
    // console.log(user)
    if(!user){
        console.log("error")
        return next(new HandleError("User doesn't exist :" ,400))
    }
    res.status(200).json({
        success: true,
        user
    })
}

export const updateUserRole = async (req, res, next) =>{
    const id = req.params.id;
    const {role } =req.body;
    const updatedRole = {role}
    const user = await User.findByIdAndUpdate(id,updatedRole,{new: true})
     if(!user){
        // console.log("error")
        return next(new HandleError("User doesn't exist :" ,400))
    }
    res.status(200).json({
        success: true,
        user
    })
}

export const deleteUser = async (req, res, next) =>{
    const id = req.params.id;
    const user= await User.findById(id);
    // console.log(user)
    if(!user){
        console.log("error")
        return next(new HandleError("User doesn't exist :" ,400))
    }
    await User.findByIdAndDelete(id)
     res.status(200).json({
        success: true,
        message: `User (${id}) details deleted successfully`,
        user
    })
}