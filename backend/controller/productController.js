import Product from '../models/productModel.js';
import HandleError from '../helper/handleError.js';
import APIHelper from '../helper/APIHelper.js';
//Add product
export const addProducts = async (req,res)=>{
    // console.log(req.body);
    req.body.user = req.user.id; // Assign the user ID from the authenticated user 
    const product = await Product.create(req.body);
    res.status(201).json({
        success:true,
        product
    })
}

//update product
export const updateProduct = async (req,res,next)=>{
    let product = await Product.findByIdAndUpdate(req.params.id, req.body, {new:true, runValidators:true})
    if(!product){
        // return res.status(500).json({
        //     success:false,
        //     message:"Product not found"
        // })
        return next(new HandleError("Product not found",404));
    }
    res.status(200).json({
        success:true,
        product
    })
}

//delete product
export const deleteProduct = async (req,res,next) =>{
    let product = await Product.findByIdAndDelete(req.params.id);
    if(!product){
       return next(new HandleError("Product not found",404));
    }
    res.status(200).json({
        success:true,
        message:"Product deleted successfully"
    })
}

//get all products
//http://localhost:8000/api/v1/products?keyword=bluetooth
export const getAllProducts = async (req,res ,next)=>{
    // const products = await Product.find();
    // console.log(req.query);
    const resultsPerPage = 4;
    const apihelper = new APIHelper(Product.find(),req.query).search().filter();
    const filterdQuery = apihelper.query.clone();
    const totalProducts = await filterdQuery.countDocuments();

    const totalpages = Math.ceil(totalProducts / resultsPerPage);
    const page = Number(req.query.page) || 1;
   

    if(totalpages > 0 && page > totalpages){
        return next(new HandleError("This page does not exist",404));
    }

    apihelper.pagination(resultsPerPage);
    const products = await apihelper.query;
    console.log(products);
    res.status(200).json({
        success:true,
        products,
        totalProducts,
        resultsPerPage,
        totalpages,
        page
    })
}

//get single product
export const getSingleProduct = async (req,res,next)=>{
    const id = req.params.id;
    const product = await Product.findById(id);
    if(!product){
        return next(new HandleError("Product not found",404));
    }
    return res.status(200).json({
        success:true,
        product
    })
}

//Add Reviews
export const createProductReview = async ( req, res, next) => {
    const {rating ,comment ,productId} = req.body;
    const review = {
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment
    }
    const product = await Product.findById(productId)
    if(!product){
        return next(new HandleError("Product not found",404));
    }

    const reviewExist = product.reviews.find((review)=>review.user.toString()==req.user.id)
    if(reviewExist){
        product.reviews.forEach((review)=>{
            if(review.user.toString()===req.user.id){
                review.rating = rating
                reviewExist.comment = comment
            }
        })
    }else{
        product.reviews.push(review)
    }
    //update Review Count
    product.numofReviews = product.reviews.length

    //Update Ratings
    let sum=0;
    product.reviews.forEach((review)=>{
        sum+=review.rating;
    })
    product.ratings = product.reviews.length > 0 ? (sum/product.reviews.length) : 0;

    await product.save({validateBeforeSave:false});
    res.status(200).json({
        success: true,
        product
    })
}

//view Review
export const adminReview = async(req, res, next) =>{
    const product = await Product.findById(req.query.id);
    if(!product){
        return next(new HandleError("Product not found",404));
    }
    res.status(200).json({
        success: true,
        reviews: product.reviews
    })
}

//admin View All Products
export const getAllProductsByAdmin = async (req, res) => {
    const products = await Product.find();
    res.status(200).json({
        success: true,
        products
    })
}

//delete Reviews
export const deleteReview = async (req, res ,next) => {
    //req.query --> (productID, reviewId)
    const product=await Product.findById(req.query.productId) //Product Id
    if(!product){
        return next(new HandleError("Product not found",404));
    }
    const reviews = product.reviews.filter((review)=> review._id.toString()!==req.query.id.toString())

    let sum=0;
    reviews.forEach((review)=>{
        sum+=review.rating;
    })
    const ratings = reviews.length >0 ? (sum/reviews.length) : 0;
    const numofReviews = reviews.length;

    await Product.findByIdAndUpdate(req.query.productId,{reviews,ratings,numofReviews},{new: true, runValidators: true})

    res.status(200).json({
        success: true,
        message: "Review Deleted Successfully",
        
    })
}