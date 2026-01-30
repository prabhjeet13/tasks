import express from "express"
import dotenv from "dotenv"
dotenv.config();
import AuthRouter from "./routes/auth.route";
import TaskRouter from "./routes/task.route";
const app = express();
const PORT = process.env.PORT || 4002;
app.use(express.json());

app.use("/api/v1/auth",AuthRouter);
app.use("/api/v1/tasks",TaskRouter);

app.listen((PORT),() => {
    console.log(`listening on port ${PORT}`);
})
