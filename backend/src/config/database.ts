import { Sequelize } from "sequelize-typescript";
import dotenv from "dotenv";
import { User } from "../models/user.model";
import { Task } from "../models/task.model";

dotenv.config();

const sequelize = new Sequelize({
  database: process.env.DB_NAME || "task_manager",
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "$ojobachA4",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  dialect: "postgres",
  models: [User, Task],
  logging: process.env.NODE_ENV === "development" ? console.log : false,
});

export default sequelize;
