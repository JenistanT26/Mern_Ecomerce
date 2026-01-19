import express from 'express';
import { addProducts, adminReview, createProductReview, deleteProduct, deleteReview, getAllProducts, getAllProductsByAdmin, getSingleProduct, updateProduct } from '../controller/productController.js';
import { rolebasedAccess, verifyUser } from './../helper/UserAuth.js';

const router = express.Router();

// router.post('/product/new',addProducts)
// router.get('/products',getAllProducts)
//user Side
router.route("/products").get(getAllProducts)
router.route('/product/:id').get(getSingleProduct)
router.route("/review").put(verifyUser,createProductReview)

//admin Side
router.route("/admin/product/create").post(verifyUser,rolebasedAccess("admin"),addProducts) ;
router.route('/admin/product/product/:id').put(verifyUser,rolebasedAccess("admin"),updateProduct)
                                .delete(verifyUser,rolebasedAccess("admin"),deleteProduct);

//view review
router.route("/admin/reviews").get(verifyUser,rolebasedAccess("admin"),adminReview)
//admin view all products
router.route("/admin/products").get(verifyUser,rolebasedAccess("admin"),getAllProductsByAdmin)
//delete review
router.route("/admin/reviews").delete(verifyUser,rolebasedAccess("admin"),deleteReview)


export default router;