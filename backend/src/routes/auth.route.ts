import express from "express";
import { Logout, RefreshToken, Signin, Signup } from "../controllers/auth.controller";
import { Auth, RefTokenAuth } from "../middlewares/auth.middlare";
const AuthRouter = express.Router();

AuthRouter.post("/signup",Signup);
AuthRouter.post("/signin",Signin);
AuthRouter.get("/reftoken",RefTokenAuth,RefreshToken);
AuthRouter.get("/logout",Auth,Logout);


export default AuthRouter;
