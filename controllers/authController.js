const express = require("express")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const User = require("../models/userModel")
const config = require("../config/db")

exports.signup = async (req, res) => {
    try {
        const { name, email, password } = req.body
        if (!name || !email || !password) {
            return res.status(400).json({ Msg: "Please Enter All The Details" })
        }
        const existing = await User.findOne({ email })
        if (existing) {
            return res.status(409).json({ Msg: "Email already registered" })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const newUser = new User({
            name,
            email,
            password: hashedPassword
        })
        await newUser.save()
        res.status(201).json({ Msg: "User registered successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!password || !email) {
            return res.status(400).json({ Msg: "Please enter email and password" })
        }
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({ Msg: "Invalid email or password" });
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({ Msg: "Invalid email or password" })
        }
        const token = jwt.sign(
            { email }, process.env.JWT_SECRET, { expiresIn: "200" }
        )
        res.status(200).json({ Msg: "Login Successful" });
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

exports.forgotpass = async (req, res) => {
    try {
        const { email } = req.body
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({ Msg: "User Not Found!" })
        }
        const resetToken = jwt.sign({id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "15m" });
       const resetLink = `http://localhost:5001/Auth/resetPass/${resetToken}`;
       res.json({ Msg: "Password reset link generated", resetLink });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

exports.resetpass = async (req, res) => {
    try {
        const token = req.params.token
        const { password } = req.body
        if (!password) {
            return res.status(404).json({ Msg: "Enter password" })
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decode.id)
        if (!user) {
            return res.status(404).json({ Msg: "User not found" });
        }
        const salt = await bcrypt.genSalt(10)
        const hashedpassword = await bcrypt.hash(password, salt)
        user.password = hashedpassword
        await user.save()
        res.status(200).json({ Msg: "Password Reset Successfully" })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}