const Category = require('./Category');
const Product = require('./Product');

// One category can have many products
Category.hasMany(Product, {
    foreignKey: 'categoryId'
});

// Each product belongs to one category
Product.belongsTo(Category, {
    foreignKey: 'categoryId'
});

module.exports = {
    Category,
    Product
};