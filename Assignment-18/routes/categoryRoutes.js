const express = require('express');
const router = express.Router();

const { Category } = require('../models');

// Add a new category
router.post('/', async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: 'Category name is required'
            });
        }

        const category = await Category.create({
            name: name.trim()
        });

        res.status(201).json({
            message: 'Category added successfully',
            category
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// View all categories
router.get('/', async (req, res) => {
    try {
        const categories = await Category.findAll();

        res.status(200).json(categories);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;