import express from "express";
import { deleted, edit, get, insert, toggle } from "../controllers/task.controller";
import {Auth} from '../middlewares/auth.middlare'
const TaskRouter = express.Router();

TaskRouter.post("/insert",Auth,insert);
TaskRouter.put("/edit/:id",Auth,edit);
TaskRouter.delete("/delete/:id",Auth,deleted);
TaskRouter.patch("/toggle/:id",Auth,toggle);
TaskRouter.post("/get",Auth,get);


export default TaskRouter;
