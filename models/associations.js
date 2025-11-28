import Product from "./Product.js";
import Category from "./Category.js";
import Brand from "./Brand.js";
import Size from "./Size.js";
import Color from "./Color.js";
import Gender from "./Gender.js";
import Discount from "./Discount.js";
import Order from "./Order.js";
import OrderItem from "./OrderItem.js";
import sequelize from "../config/db.js";

// ===== PRODUCT RELATIONS =====
Product.belongsTo(Category, { foreignKey: "categoryId" });
Category.hasMany(Product, { foreignKey: "categoryId" });

Product.belongsTo(Brand, { foreignKey: "brandId" });
Brand.hasMany(Product, { foreignKey: "brandId" });

Product.belongsTo(Size, { foreignKey: "sizeId" });
Size.hasMany(Product, { foreignKey: "sizeId" });

Product.belongsTo(Color, { foreignKey: "colorId" });
Color.hasMany(Product, { foreignKey: "colorId" });

Product.belongsTo(Gender, { foreignKey: "genderId" });
Gender.hasMany(Product, { foreignKey: "genderId" });

// ===== DISCOUNTS =====
Discount.belongsTo(Product, { foreignKey: "productId" });
Product.hasMany(Discount, { foreignKey: "productId" });

// ===== ORDERS =====
Order.hasMany(OrderItem, { foreignKey: "orderId" });
OrderItem.belongsTo(Order, { foreignKey: "orderId" });

OrderItem.belongsTo(Product, { foreignKey: "productId" });
Product.hasMany(OrderItem, { foreignKey: "productId" });

// Export everything
export {
  sequelize,
  Product,
  Category,
  Brand,
  Size,
  Color,
  Gender,
  Discount,
  Order,
  OrderItem
};
