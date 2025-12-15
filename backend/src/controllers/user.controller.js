import User from "../models/user.model.js"
import { validateAddUserData } from "../lib/utils.js"

export const addUser = async (req, res) => {
    try {
        validateAddUserData(req)
        const { fullName, email, phone, age, city } = req.body;
        const newUser = await User({ fullName, email, phone, age, city });
        await newUser.save();

        return res.status(201).json({
            statusCode: 201,
            message: 'user added succesfully',
            data: newUser
        })
    } catch (err) {
        // TODO: explicitly handle validation error with status 400
        // console.log("Error in create user controller:", err)

        // If validation error → return 400
        if (err.statusCode === 400) {
            return res.status(400).json({
                statusCode: 400,
                message: err.message
            })
        }

        // 2) Mongoose validation errors
        if (err.name === "ValidationError") {
            const errors = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({
                statusCode: 400,
                message: "Validation failed",
                errors
            });
        }

        // If mongoose unique email error
        if (err.code === 11000) {
            return res.status(400).json({
                statusCode: 400,
                message: "Email already exist"
            })
        }

        // server error
        res.status(500).json({
            statusCode: 500,
            message: "Internal server error",
            error: err.message
        })
    }
}



export const getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1; // Konsa page chahiye (default: 1)
        const limit = parseInt(req.query.limit) || 5; // Ek page me kitne users (default: 10)

        // 1️⃣ Total users count first
        const totalUsers = await User.countDocuments({});

        // 2️⃣ Total pages
        const totalPages = Math.ceil(totalUsers / limit) || 1;

        // 3️⃣ Auto-correct page
        if (page > totalPages) page = totalPages;
        if (page < 1) page = 1;

        // 4️⃣ Calculate skip
        const skip = (page - 1) * limit;

        // 5️⃣ Fetch users for that page
        const users = await User.find({})
            .skip(skip)
            .limit(limit);

        // 6️⃣ Flags
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;
        // todo: add server side  pagination

        if (users.length === 0) {
            return res.status(200).json({
                statusCode: 200,
                data: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalUsers: 0,
                    limit,
                    hasNextPage: false,
                    hasPrevPage: false
                },
                message: "No user available , please add some user"
            })
        }

        res.status(200).json({
            statusCode: 200,
            message: "All users fetched successfully!",
            pagination: {
                currentPage: page,
                totalPages,
                totalUsers,
                limit,
                hasNextPage,
                hasPrevPage
            },
            data: users,
        })
    } catch (err) {
        console.log("Error in get all users controller:", err)
        res.status(500).json({
            statusCode: 500,
            message: "Internal server error",
            error: err.message
        })
    }
}

export const updateUser = async (req, res) => {
    // todo: add duplicate email validation
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({
                statusCode: 400,
                message: "Id is required"
            })
        }

        // todo: add validation
        const updatedData = req.body;
        const ALLOWED_UPDATES = ["fullName", "email", "phone", "age", "city"];
        const isUpdateAllowed = Object.keys(updatedData).every((k) => ALLOWED_UPDATES.includes(k));


        if (!isUpdateAllowed) {
            return res.status(400).json({
                statusCode: 400,
                message: "Update is not allowed"
            })
        }

        const updatedUser = await User.findByIdAndUpdate(id, updatedData, { runValidators: true, returnDocument: "after" });

        if (!updatedData) {
            return res.status(404).json({
                statusCode: 404,
                message: "user not found"
            })
        }

        res.status(200).json({
            statusCode: 200,
            message: "User updated successfully",
            data: updatedUser
        })

    } catch (error) {
        console.log("Error in update controller")
        res.status(500).json({
            statusCode: 500,
            message: "Internal server error",
            error: error.message
        })
    }
}



export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(id);
        if (!id) {
            return res.status(400).json({
                statusCode: 400,
                message: "Id is required"
            })
        }

        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return status(404).json({
                statusCode: 400,
                message: "USer not found"
            })
        }

        res.status(200).json({
            statusCode: 200,
            "message": "User deleted successfully",
            data: deletedUser
        })
    } catch (error) {
        res.status(500).json({
            statusCode: 500,
            message: "Internal server error",
            error: error.message
        })
    }



}