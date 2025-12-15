import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullName:{
        type: String,
        required: true,
        minLength: 3,
        maxLength: 30,
        trim: true
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        unique: true
    }, 
    phone:{
        type: String,
        required: true,
        trim: true,
        match: /^[0-9]{10}$/ 
    },
    city:{
        type: String,
        required: true,
        maxLength: 30
    },
    age:{
        type: Number,
        required: true
    }
})

const User = mongoose.model("User", userSchema);
export default User;