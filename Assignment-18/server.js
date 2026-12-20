const express = require('express');
const sequelize = require('./config/database');

const { Category, Product } = require('./models');

const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');

const app = express();

app.use(express.json());

// Default route
app.get('/', (req, res) => {
    res.send('Inventory Management System is running');
});

// Category APIs
app.use('/api/categories', categoryRoutes);

// Product APIs
app.use('/api/products', productRoutes);

// Start server and connect database
const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await sequelize.authenticate();

        console.log('PostgreSQL connected successfully');

        await sequelize.sync();

        console.log('Database tables synchronized');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Unable to connect to database:', error.message);
    }
}

startServer();
