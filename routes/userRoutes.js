const express=require("express")
const userController=require("../controllers/authController")
const router=express.Router()


router.post("/signup",userController.signup)
router.post("/login",userController.login)
router.post("/forgotPass",userController.forgotpass)
router.post("/resetPass/:token",userController.resetpass)
module.exports=router


