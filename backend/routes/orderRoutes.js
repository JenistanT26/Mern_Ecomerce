import express from "express"
import { rolebasedAccess, verifyUser } from './../helper/UserAuth.js';
import { deleteOrder, getAllOrders, getAllOrdersbyAdmin, getOrderDetails, placeOrder, updateOrderStatus } from "../controller/orderController.js";

const router = express.Router()

router.route("/new/order").post(verifyUser,placeOrder)
router.route("/order/:id").get(verifyUser,getOrderDetails)
router.route("/orders/user").get(verifyUser,getAllOrders)

//admin
router.route("/admin/orders").get(verifyUser,rolebasedAccess("admin") ,getAllOrdersbyAdmin)
router.route("/admin/order/:id").delete(verifyUser,rolebasedAccess("admin"),deleteOrder)
                                    .put(verifyUser,rolebasedAccess("admin"),updateOrderStatus)



export default router