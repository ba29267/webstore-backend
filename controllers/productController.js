import { Op } from "sequelize";
import { 
  Product, 
  Category, 
  Brand, 
  Size, 
  Color, 
  Gender, 
  Discount, 
  OrderItem 
} from "../models/associations.js";

// basic CRUD
export const getProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [
        Category,
        Brand,
        Size,
        Color,
        Gender,
        {
          model: Discount,
          required: false  
        }
      ]
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        Category,
        Brand,
        Size,
        Color,
        Gender,
        {
          model: Discount,
          required: false  // <-- include discounts if exist
        }
      ]
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const p = await Product.create(req.body);
    res.status(201).json(p);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

export const updateProduct = async (req, res) => {
  try {
    const p = await Product.findByPk(req.params.id);
    if (!p) return res.status(404).json({ message: "Product not found" });
    await p.update(req.body);
    res.json(p);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

export const deleteProduct = async (req, res) => {
  try {
    const p = await Product.findByPk(req.params.id);
    if (!p) return res.status(404).json({ message: "Not found" });
    await p.destroy();
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// apply discount
export const applyDiscount = async (req, res) => {
  try {
    const { percent, startDate, endDate } = req.body;
    const productId = req.params.id;
    const discount = await Discount.create({ percent, startDate, endDate, productId });
    res.json(discount);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// advanced search
export const searchProducts = async (req, res) => {
  const { category, gender, brand, price_min, price_max, size, color, availability } = req.query;
  const where = {};

  if (price_min || price_max) {
    where.price = {};
    if (price_min) where.price[Op.gte] = parseFloat(price_min);
    if (price_max) where.price[Op.lte] = parseFloat(price_max);
  }

  if (availability === "in_stock") where.quantity = { [Op.gt]: 0 };
  if (availability === "out_of_stock") where.quantity = 0;

  const include = [];
  if (category) include.push({ model: Category, where: { name: category } });
  else include.push(Category);
  if (brand) include.push({ model: Brand, where: { name: brand } });
  else include.push(Brand);
  if (size) include.push({ model: Size, where: { name: size } });
  else include.push(Size);
  if (color) include.push({ model: Color, where: { name: color } });
  else include.push(Color);
  if (gender) include.push({ model: Gender, where: { name: gender } });
  else include.push(Gender);

  try {
    const products = await Product.findAll({ where, include });
    res.json(products);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// real-time quantity
export const getProductQuantity = async (req, res) => {
  try {
    const id = req.params.id;
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ message: "Not found" });
    const sold = await OrderItem.sum("quantity", { where: { productId: id } });
    const current = product.quantity - (sold || 0);
    res.json({
      product_id: product.id,
      name: product.name,
      initial_quantity: product.quantity,
      sold_quantity: sold || 0,
      current_quantity: current
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};


export const filterProducts = async (req, res) => {
  try {
    const { category, brand, size, color, gender, minPrice, maxPrice } = req.query;
    const where = {};

    if (category) where.category = category;
    if (brand) where.brand = brand;
    if (size) where.size = size;
    if (color) where.color = color;
    if (gender) where.gender = gender;

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.$gte = Number(minPrice);
      if (maxPrice) where.price.$lte = Number(maxPrice);
    }

    const products = await Product.findAll({ where });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const sortProducts = async (req, res) => {
  try {
    const { by, order = "ASC" } = req.query;

    const allowed = ["price", "name", "quantity"];
    if (!allowed.includes(by)) return res.status(400).send("Invalid sort field");

    const products = await Product.findAll({
      order: [[by, order.toUpperCase()]],
    });

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
