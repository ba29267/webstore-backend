import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";
import Product from "../models/Product.js";
import Client from "../models/Client.js";
import Discount from "../models/Discount.js";
import { Op } from "sequelize";

// Helper function to get active discount for a product
const getActiveDiscount = async (productId) => {
  const now = new Date();
  const discount = await Discount.findOne({
    where: {
      productId: productId,
      startDate: { [Op.lte]: now },
      endDate: { [Op.gte]: now }
    },
    order: [['percent', 'DESC']] // Get highest discount if multiple active
  });
  return discount;
};

// Helper function to calculate discounted price
const calculateDiscountedPrice = (originalPrice, discountPercent) => {
  if (!discountPercent || discountPercent <= 0) return originalPrice;
  const discountAmount = (originalPrice * discountPercent) / 100;
  return parseFloat((originalPrice - discountAmount).toFixed(2));
};

// place order
export const createOrder = async (req, res) => {
  try {
    // expected: { client: {name,email,...}, items: [{productId, quantity, price}] }
    const { client, items } = req.body;
    
    // Check stock availability and calculate prices with discounts
    let calculatedTotal = 0;
    const itemsWithPrices = [];
    
    for (const it of items) {
      const product = await Product.findByPk(it.productId, {
        include: [{ model: Discount, required: false }]
      });
      if (!product) {
        return res.status(404).json({ error: `Product with id ${it.productId} not found` });
      }
      if (product.quantity < it.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for product ${product.name}. Available: ${product.quantity}, Requested: ${it.quantity}` 
        });
      }
      
      // Get active discount
      const activeDiscount = await getActiveDiscount(it.productId);
      
      // Calculate price: use provided price, or apply discount to product price
      let itemPrice;
      if (it.price) {
        // If price is provided, use it (might already be discounted)
        itemPrice = it.price;
      } else {
        // Calculate discounted price
        itemPrice = activeDiscount 
          ? calculateDiscountedPrice(product.price, activeDiscount.percent)
          : product.price;
      }
      
      const itemTotal = itemPrice * it.quantity;
      calculatedTotal += itemTotal;
      itemsWithPrices.push({ 
        ...it, 
        price: itemPrice,
        originalPrice: product.price,
        discountPercent: activeDiscount ? activeDiscount.percent : null
      });
    }

    const clientRec = await Client.create(client);
    const orderData = { clientId: clientRec.id, total_price: calculatedTotal };
    // If user is authenticated, link order to user
    if (req.user && req.user.id) {
      orderData.userId = req.user.id;
    }
    const order = await Order.create(orderData);

    // Create order items and reduce stock
    for (const it of itemsWithPrices) {
      // create order item
      await OrderItem.create({
        orderId: order.id,
        productId: it.productId,
        quantity: it.quantity,
        price: it.price
      });
      
      // Reduce stock immediately when order is created
      const product = await Product.findByPk(it.productId);
      if (product) {
        product.quantity = product.quantity - it.quantity;
        await product.save();
      }
    }
    
    // Return order with full details
    const orderWithDetails = await Order.findByPk(order.id, {
      include: [
        { model: Client },
        { 
          model: OrderItem, 
          include: [Product] 
        }
      ]
    });
    
    const orderJson = orderWithDetails.toJSON();
    const orderItems = orderJson.OrderItems || [];
    
    res.status(201).json({
      ...orderJson,
      itemCount: orderItems.length,
      totalItems: orderItems.reduce((sum, item) => sum + item.quantity, 0)
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// admin/advanced: update status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: "Not found" });

    const items = await OrderItem.findAll({ where: { orderId: order.id } });
    
    // If order is being cancelled or rejected, restore stock
    if ((status === "cancelled" || status === "rejected") && 
        order.status !== "cancelled" && order.status !== "rejected") {
      for (const it of items) {
        const product = await Product.findByPk(it.productId);
        if (!product) continue;
        product.quantity = product.quantity + it.quantity;
        await product.save();
      }
    }
    // If order was cancelled/rejected and is now being confirmed, reduce stock again
    else if (status === "confirmed" && 
             (order.status === "cancelled" || order.status === "rejected")) {
      for (const it of items) {
        const product = await Product.findByPk(it.productId);
        if (!product) continue;
        // Check if enough stock is available
        if (product.quantity < it.quantity) {
          return res.status(400).json({ 
            error: `Insufficient stock for product ${product.name}. Available: ${product.quantity}, Required: ${it.quantity}` 
          });
        }
        product.quantity = product.quantity - it.quantity;
        await product.save();
      }
    }
    // Note: Stock is already reduced when order is created, so no need to reduce again on confirmation

    order.status = status;
    await order.save();
    
    // Return order with full details
    const orderWithDetails = await Order.findByPk(order.id, {
      include: [
        { model: Client },
        { 
          model: OrderItem, 
          include: [Product] 
        }
      ]
    });
    
    const orderJson = orderWithDetails.toJSON();
    res.json({
      ...orderJson,
      itemCount: orderJson.OrderItems?.length || 0,
      totalItems: orderJson.OrderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// get orders: admin or user-specific
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        { model: Client },
        { 
          model: OrderItem, 
          include: [Product] 
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    // Add item count and total items to each order
    const ordersWithDetails = orders.map(order => {
      const orderJson = order.toJSON();
      const items = orderJson.OrderItems || [];
      return {
        ...orderJson,
        itemCount: items.length,
        totalItems: items.reduce((sum, item) => sum + item.quantity, 0)
      };
    });
    
    res.json(ordersWithDetails);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            where: { userId: req.user.id },
            include: [
                { model: Client },
                { 
                    model: OrderItem, 
                    include: [Product] 
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Add item count and total items to each order
        const ordersWithDetails = orders.map(order => {
            const orderJson = order.toJSON();
            const items = orderJson.OrderItems || [];
            return {
                ...orderJson,
                itemCount: items.length,
                totalItems: items.reduce((sum, item) => sum + item.quantity, 0)
            };
        });

        res.json(ordersWithDetails);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: Client },
        { 
          model: OrderItem, 
          include: [Product] 
        }
      ]
    });

    if (!order) return res.status(404).json({ message: "Order not found" });

    // Users can only access their own orders (unless admin)
    if (req.user.role === "simple" && order.userId !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const orderJson = order.toJSON();
    const items = orderJson.OrderItems || [];
    
    // Calculate total from items to ensure accuracy
    const calculatedTotal = items.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);
    
    // Update total_price if it doesn't match calculated total
    if (Math.abs(orderJson.total_price - calculatedTotal) > 0.01) {
      order.total_price = calculatedTotal;
      await order.save();
      orderJson.total_price = calculatedTotal;
    }

    res.json({
      ...orderJson,
      itemCount: items.length,
      totalItems: items.reduce((sum, item) => sum + item.quantity, 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const deleteOrder = async (req, res) => {
  try {
    const deleted = await Order.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).send("Order not found");
    res.send("Order deleted");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};