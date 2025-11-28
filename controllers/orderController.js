import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";
import Product from "../models/Product.js";
import Client from "../models/Client.js";

// place order
export const createOrder = async (req, res) => {
  try {
    // expected: { client: {name,email,...}, items: [{productId, quantity}], total_price }
    const { client, items, total_price } = req.body;
    const clientRec = await Client.create(client);
    const order = await Order.create({ clientId: clientRec.id, total_price });

    for (const it of items) {
      // create order item
      const item = await OrderItem.create({
        orderId: order.id,
        productId: it.productId,
        quantity: it.quantity,
        price: it.price || 0
      });
      // optionally reduce stock immediately on confirmed status; here we do not alter stock until status is 'confirmed'
    }
    res.status(201).json(order);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// admin/advanced: update status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: "Not found" });

    // if confirming order, subtract from stock
    if (status === "confirmed" && order.status !== "confirmed") {
      const items = await OrderItem.findAll({ where: { orderId: order.id } });
      for (const it of items) {
        const product = await Product.findByPk(it.productId);
        if (!product) continue;
        product.quantity = product.quantity - it.quantity;
        await product.save();
      }
    }

    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// get orders: admin or user-specific
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll();
    res.json(orders);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            where: { user_id: req.user.id },
            include: [{ model: OrderItem }]
        });

        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [OrderItem],
    });

    if (!order) return res.status(404).send("Order not found");

    // Users can only access their own orders (unless admin)
    if (req.user.role === "simple" && order.user_id !== req.user.id) {
      return res.status(403).send("Forbidden");
    }

    res.json(order);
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