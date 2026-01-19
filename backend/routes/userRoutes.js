import express from "express";
import { registerUser , LoginUser ,logout, forgetPassword, resetPassword ,profile , updatePassword ,updateProfile, getUsers, getSingleUser, updateUserRole, deleteUser} from "../controller/userController.js";
import { rolebasedAccess, verifyUser } from './../helper/UserAuth.js';

const router = express.Router();

router.route("/register").post(registerUser);
router.route("/login").post(LoginUser);
router.route("/logout").post(logout);
router.route("/password/forget").post(forgetPassword);
router.route("/reset/:token").post(resetPassword);
router.route("/profile").get(verifyUser,profile);
router.route("/password/update").put(verifyUser,updatePassword);
router.route("/profile/update").put(verifyUser,updateProfile);

router.route("/admin/users").get(verifyUser,rolebasedAccess("admin"), getUsers)
router.route("/admin/user/:id").get(verifyUser,rolebasedAccess("admin"), getSingleUser)
                                    .put(verifyUser,rolebasedAccess("admin"),updateUserRole)
                                        .delete(verifyUser,rolebasedAccess("admin"),deleteUser)




export default router;