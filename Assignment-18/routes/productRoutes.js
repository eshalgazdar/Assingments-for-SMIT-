const express = require('express');
const router = express.Router();

const { Product, Category } = require('../models');

// Add a new product
router.post('/', async (req, res) => {
    try {
        const { name, price, quantity, categoryId } = req.body;

        if (!name || !name.trim() ||
            price === undefined || price === null ||
            quantity === undefined || quantity === null ||
            categoryId === undefined || categoryId === null) {

            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const parsedPrice = Number(price);
        const parsedQuantity = Number(quantity);
        const parsedCategoryId = Number(categoryId);

        if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
            return res.status(400).json({
                message: 'Price cannot be negative and must be a valid number'
            });
        }

        if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
            return res.status(400).json({
                message: 'Quantity must be a non-negative integer'
            });
        }

        if (!Number.isInteger(parsedCategoryId) || parsedCategoryId < 1) {
            return res.status(400).json({
                message: 'Invalid category ID'
            });
        }

        const category = await Category.findByPk(parsedCategoryId);

        if (!category) {
            return res.status(404).json({
                message: 'Category not found'
            });
        }

        const product = await Product.create({
            name: name.trim(),
            price: parsedPrice,
            quantity: parsedQuantity,
            categoryId: parsedCategoryId
        });

        res.status(201).json({
            message: 'Product added successfully',
            product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// View all products with their categories
router.get('/', async (req, res) => {
    try {
        const products = await Product.findAll({
            include: {
                model: Category
            }
        });

        res.status(200).json(products);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// View a single product
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: {
                model: Category
            }
        });

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json(product);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Update a product
router.put('/:id', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        const { name, price, quantity, categoryId } = req.body;

        if (name !== undefined &&
            (typeof name !== 'string' || !name.trim())) {
            return res.status(400).json({
                message: 'Product name cannot be empty'
            });
        }

        if (price !== undefined) {
            const p = Number(price);

            if (!Number.isFinite(p) || p < 0) {
                return res.status(400).json({
                    message: 'Invalid price'
                });
            }
        }

        if (quantity !== undefined) {
            const q = Number(quantity);

            if (!Number.isInteger(q) || q < 0) {
                return res.status(400).json({
                    message: 'Invalid quantity'
                });
            }
        }

        if (categoryId !== undefined) {
            const c = Number(categoryId);

            if (!Number.isInteger(c) || c < 1) {
                return res.status(400).json({
                    message: 'Invalid category ID'
                });
            }

            const category = await Category.findByPk(c);

            if (!category) {
                return res.status(404).json({
                    message: 'Category not found'
                });
            }
        }

        await product.update({
            ...(name !== undefined && { name: name.trim() }),
            ...(price !== undefined && { price: Number(price) }),
            ...(quantity !== undefined && { quantity: Number(quantity) }),
            ...(categoryId !== undefined && { categoryId: Number(categoryId) })
        });

        res.status(200).json({
            message: 'Product updated successfully',
            product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Delete a product
router.delete('/:id', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        await product.destroy();

        res.status(200).json({
            message: 'Product deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;