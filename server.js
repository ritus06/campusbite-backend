const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

let menu = [
    { id: 1, name: "Masala Dosa", price: 50, available: true, prepTime: 10 },
    { id: 2, name: "Veg Biryani", price: 80, available: true, prepTime: 15 },
    { id: 3, name: "Cold Coffee", price: 40, available: true, prepTime: 5 },
    { id: 4, name: "Samosa (2 pcs)", price: 25, available: true, prepTime: 3 }
];

let orders = [];

app.get('/api/menu', (req, res) => {
    res.json(menu);
});

app.post('/api/orders', (req, res) => {
    const { studentName, items, slot } = req.body;
    const totalAmount = items.reduce((sum, item) => sum + item.price, 0);

    const newOrder = {
        orderId: "ORD-" + Math.floor(1000 + Math.random() * 9000),
        studentName,
        items,
        slot,
        totalAmount,
        status: "Preparing",
        qrToken: `TOKEN-${Date.now()}`
    };

    orders.push(newOrder);
    io.emit('new_order', newOrder);
    res.status(201).json(newOrder);
});

app.get('/api/orders', (req, res) => {
    res.json(orders);
});

app.patch('/api/orders/:orderId', (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;

    const order = orders.find(o => o.orderId === orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    io.emit('order_status_updated', order);
    res.json(order);
});

server.listen(process.env.PORT || 5000, () => {
    console.log('Backend server running on http://localhost:5000');
});
