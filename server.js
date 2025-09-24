const express=require("express")
const mongoose=require("mongoose")
const dotenv=require("dotenv")
const ConnectDB = require("./config/db")
const router = require("./routes/userRoutes")
dotenv.config()
const app=express()
app.use(express.json())
ConnectDB()
app.use("/Auth",router)
const PORT = process.env.PORT || 5001;
app.listen(PORT,()=>
    console.log(`Server Started at PORT ${PORT}`)
)
