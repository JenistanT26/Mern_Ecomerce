import mongoose from "mongoose";
import validator from "validator";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";


const userSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: [true , "Please provide a name"],
            maxLength: [25, "Invalid name. Please enter a name with less than 25 characters"],
            minLength: [3, "Invalid name. Please enter a name with more than 3 characters"],
        },
        email:{
            type: String,
            required: [true , "Please provide an email"],
            unique: true,
            validate: [validator.isEmail, "Please enter a valid email address"]
        },
        password:{ 
            type: String,
            required: [true , "Please provide a password"],
            minLength: [8, "Password should be at least 8 characters long"],
            select: false,
        },
        avatar:{
            public_id:{
                type:String,
                required:true,
            },
            url:{
                type:String,
                required:true,
            }
        },
        role:{
            type: String,
            default: "user"
        },
        resetPasswordToken: String,
        resetPasswordExpire: Date,
    },{
        timestamps: true,
    }
)

userSchema.pre("save", async function(){
    if (!this.isModified("password")) return;
    this.password = await bcryptjs.hash(this.password, 10);
});

userSchema.methods.getJWTToken = function(){
    return jwt.sign({id: this._id},process.env.JWT_SECRET,{
        expiresIn: process.env.JWT_EXPIRE,
    });
}

userSchema.methods.verifyPassword = async function(enteredPassword){
    return await bcryptjs.compare(enteredPassword, this.password);
}

userSchema.methods.createPasswordResetToken = async function(){
    const resetToken = crypto.randomBytes(20).toString('hex');
    this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.resetPasswordExpire = Date.now() + 30 * 60 * 1000; //30 minutes
    return resetToken;
}

export default mongoose.model("User",userSchema);