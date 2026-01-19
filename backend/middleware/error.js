import HandleError from "../helper/handleError.js";

export default (err, req , res , next )=>{
    err.statuscode = err.statuscode || 500 ;
    err.message = err.message || "Internal Server Error" ; 
    
    //duplicate key error
    if(err.code === 11000){
        err.message = `This  ${Object.keys(err.keyValue)} is already registered. Please use another one.`;
        err = new HandleError(err.message , 400);
    }

    res.status(err.statuscode).json({
        success:false,
        message:err.message
    })
}