import { Sequelize } from "sequelize-typescript";
import dotenv from "dotenv";
// import path from "path";
// import { User } from '../models/user.model';
// import { Task } from '../models/task.model';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const sequelize = new Sequelize({
  database: process.env.DB_NAME || "task_manager",
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "$ojobachA4",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  dialect: "postgres",
  models: [path.join(__dirname, "../models/*.model.{ts,js}")],
  // modelMatch: (filename, member) => {
  //   // Remove .model.ts or .model.js extension and compare
  //   const modelName = filename.replace(".model", "").replace(/\.(ts|js)$/, "");
  //   return modelName.toLowerCase() === member.toLowerCase();
  // },
  logging: process.env.NODE_ENV === "development" ? console.log : false,
});

export default sequelize;
