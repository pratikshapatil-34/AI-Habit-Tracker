import mongoose from "mongoose";
import { min } from "date-fns";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
    name: {
        type: String,required: true,trim: true
    },
    email: {
        type: String,required: true,unique: true,trim: true,lowercase: true
    },
    password: {type: String,required: true,minlength: 6},
    avatar: {type: String,default: ""},
    morningMotivation: {type: String,default: false},
}, { timestamps: true });

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

export default mongoose.model("User", userSchema);

