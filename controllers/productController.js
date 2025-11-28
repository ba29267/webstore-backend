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

// Helper function to get active discount for a product (latest one)
const getActiveDiscount = async (productId) => {
  const now = new Date();
  // Get the latest discount (by createdAt DESC) that is currently active
  const discount = await Discount.findOne({
    where: {
      productId: productId,
      percent: { [Op.not]: null }, // Exclude discounts with null percent
      [Op.or]: [
        // Discount is active if dates are null (always active) or within date range
        {
          startDate: null,
          endDate: null
        },
        {
          startDate: { [Op.lte]: now },
          endDate: { [Op.gte]: now }
        }
      ]
    },
    order: [['createdAt', 'DESC']] // Get latest discount
  });
  return discount;
};

// Helper function to clean up invalid discounts (with null percent)
const cleanupInvalidDiscounts = async (productId) => {
  await Discount.destroy({
    where: {
      productId: productId,
      percent: null
    }
  });
};

// Helper function to get the latest discount (regardless of active status)
const getLatestDiscount = async (productId) => {
  const discount = await Discount.findOne({
    where: {
      productId: productId,
      percent: { [Op.not]: null } // Exclude discounts with null percent
    },
    order: [['createdAt', 'DESC']] // Get latest discount
  });
  return discount;
};

// Helper function to calculate discounted price
const calculateDiscountedPrice = (originalPrice, discountPercent) => {
  if (!discountPercent || discountPercent <= 0) return originalPrice;
  const discountAmount = (originalPrice * discountPercent) / 100;
  return parseFloat((originalPrice - discountAmount).toFixed(2));
};

// Helper function to add discounted price to product
const addDiscountedPrice = async (product) => {
  const productJson = product.toJSON ? product.toJSON() : product;
  
  // Filter out discounts with null percent from the response
  if (productJson.Discounts && Array.isArray(productJson.Discounts)) {
    productJson.Discounts = productJson.Discounts.filter(d => d.percent !== null);
    // Only keep the latest discount
    if (productJson.Discounts.length > 0) {
      productJson.Discounts = [productJson.Discounts.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      )[0]];
    }
  }
  
  // Store original price
  const originalPrice = productJson.price;
  
  const activeDiscount = await getActiveDiscount(productJson.id);
  
  if (activeDiscount) {
    const discountedPrice = calculateDiscountedPrice(originalPrice, activeDiscount.percent);
    // Update price to show discounted price
    productJson.price = discountedPrice;
    productJson.originalPrice = originalPrice;
    productJson.discountedPrice = discountedPrice;
    productJson.activeDiscount = {
      percent: activeDiscount.percent,
      startDate: activeDiscount.startDate,
      endDate: activeDiscount.endDate
    };
  } else {
    productJson.originalPrice = originalPrice;
    productJson.discountedPrice = originalPrice;
    productJson.activeDiscount = null;
  }
  
  return productJson;
};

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
          required: false,
          where: {
            percent: { [Op.not]: null } // Only include discounts with valid percent
          },
          order: [['createdAt', 'DESC']]
        }
      ]
    });
    
    // Add discounted prices to each product
    const productsWithDiscounts = await Promise.all(
      products.map(product => addDiscountedPrice(product))
    );
    
    res.json(productsWithDiscounts);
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
          required: false,
          where: {
            percent: { [Op.not]: null } // Only include discounts with valid percent
          },
          order: [['createdAt', 'DESC']]
        }
      ]
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    
    // Add discounted price
    const productWithDiscount = await addDiscountedPrice(product);
    res.json(productWithDiscount);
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
    const p = await Product.findByPk(req.params.id, {
      include: [
        Category,
        Brand,
        Size,
        Color,
        Gender,
        {
          model: Discount,
          required: false,
          where: {
            percent: { [Op.not]: null }
          },
          order: [['createdAt', 'DESC']]
        }
      ]
    });
    if (!p) return res.status(404).json({ message: "Product not found" });
    await p.update(req.body);
    
    // Reload to get updated data with associations
    await p.reload({
      include: [
        Category,
        Brand,
        Size,
        Color,
        Gender,
        {
          model: Discount,
          required: false,
          where: {
            percent: { [Op.not]: null }
          },
          order: [['createdAt', 'DESC']]
        }
      ]
    });
    
    // Add discounted price
    const productWithDiscount = await addDiscountedPrice(p);
    res.json(productWithDiscount);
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
    // Accept both 'percent' and 'discount' field names
    const percent = req.body.percent || req.body.discount;
    const { startDate, endDate } = req.body;
    const productId = req.params.id;
    
    // Validate product exists
    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    
    // Validate discount percentage
    if (percent === undefined || percent === null || percent <= 0 || percent > 100) {
      return res.status(400).json({ error: "Discount percent must be between 1 and 100" });
    }
    
    // Validate dates
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end < start) {
        return res.status(400).json({ error: "End date must be after start date" });
      }
    }
    
    // Clean up invalid discounts first
    await cleanupInvalidDiscounts(productId);
    
    // Delete all existing discounts for this product (only 1 discount per product)
    await Discount.destroy({
      where: { productId: productId }
    });
    
    // Create new discount (latest one)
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
