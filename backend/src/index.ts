import express from "express"
import dotenv from "dotenv"
import cors from "cors";
dotenv.config();
import AuthRouter from "./routes/auth.route";
import TaskRouter from "./routes/task.route";
const app = express();
const PORT = process.env.PORT || 4002;
app.use(express.json());

app.use(cors({
    origin : "https://tasks-virid.vercel.app",
    methods : ["GET","POST","PUT","PATCH","DELETE"],
    credentials : true
}))

app.use("/api/v1/auth",AuthRouter);
app.use("/api/v1/tasks",TaskRouter);

app.listen((PORT),() => {
    console.log(`listening on port ${PORT}`);
})
