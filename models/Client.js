import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Client = sequelize.define("Client", {
  name: DataTypes.STRING,
  email: DataTypes.STRING,
  phone: DataTypes.STRING,
  address: DataTypes.STRING
});

export default Client;
