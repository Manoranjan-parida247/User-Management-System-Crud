import express from "express";
import {addUser, getAllUsers, updateUser, deleteUser} from "../controllers/user.controller.js"

const router = express.Router();


router.post("/users", addUser);
router.get("/users", getAllUsers);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);


export default router;