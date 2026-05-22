import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || d37a9a9276d9c5fdd066fab93a1c2ebd51f1df007fa5c1b0389ee835ff2048fe6ee9711411a16bd7ac72dfa7fd5ee68dd506d2ab307970a4822af8185a167949, { expiresIn: process.env.JWT_EXPIRES_IN || "30d" });
};



export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Please provide name, email and password" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }
const exists = await User.findOne({email});
if (exists) {
    return res.status(400).json({ message: "User already exists with this email" });
}

const user = await User.create({ name, email, password, avatar: name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() });
const token = signToken(user._id);
res.status(201).json({ user, token });
    } catch (error) {  
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
};

export const login = async (req, res) => {
    try{
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Please provide email and password" });
        }
        const user = await User.findOne({ email:email.toLowerCase() });
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const token = signToken(user._id);
        res.json({ user, token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
};

export const me = async (req, res) => {
    res.json(req.user);
}

export const updateProfile = async (req, res) => {
    try {
        const { name, morningMotivation } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (name !== undefined) {
            user.name = name;
            user.avatar = name.charAt(0).toUpperCase();
        }

        if (morningMotivation !== undefined) {
            user.morningMotivation = morningMotivation;
        }

        await user.save();
        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
};



