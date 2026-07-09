const express = require('express');
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

const app = express();
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '152007jayden@',
  database: 'c237_supermarketapp'
});

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.locals.getImageSrc = (image) => {
  if (!image) {
    return '';
  }

  if (/^https?:\/\//i.test(image) || /^data:/i.test(image) || image.startsWith('/')) {
    return image;
  }

  const fileName = image.replace(/^images\//i, '');
  const publicRootPath = path.join(__dirname, 'public', fileName);
  const publicImagesPath = path.join(__dirname, 'public', 'images', fileName);

  if (fs.existsSync(publicRootPath)) {
    return `/${fileName}`;
  }

  if (fs.existsSync(publicImagesPath)) {
    return `/images/${fileName}`;
  }

  return `/${fileName}`;
};


// enable static files
app.use(express.static('public'));


connection.connect((error) => {
  if (error) {
    console.error('Database connection error:', error.message);
  }
});

connection.on('error', (error) => {
  console.error('Database connection error:', error.message);
});

app.get('/', (req, res) => {
  const sql = 'SELECT * FROM products';

  connection.query(sql, (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error Retrieving products');
    }

    res.render('index', { products: results });
  });
});

app.get('/product/:id', (req, res) => {
  // Extract the product ID from the request parameters
  const productId = req.params.id;
  const sql = 'SELECT * FROM products WHERE productId = ?';

  // Fetch data from MySQL based on the product ID
  connection.query(sql, [productId], (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error Retrieving product by ID');
    }

    // Check if any product with the given ID was found
    if (results.length > 0) {
      // Render HTML page with the product data
      res.render('product', { product: results[0] });
    } else {
      // If no product with the given ID was found
      res.send('Product not found');
    }
  });
});

app.get('/editProduct/:id', (req,res) => {
const productId = req.params.id;
const sql = 'SELECT * FROM products WHERE productId = ?';
// Fetch data from MySQL based on the product ID
connection.query( sql , [productId], (error, results) => {
if (error) {
console.error('Database query error:', error.message);
return res.send('Error retrieving product by ID');
}
// Check if any product with the given ID was found
if (results.length > 0) {
// Render HTML page with the product data
res.render('editProduct', { product: results[0] });
} else {
// If no product with the given ID was found, render a 404 page or handle it accordingly
res.send('Product not found');
}
});
});

app.get('/addProduct', (req, res) => {
res.render('addProduct');
});

app.post('/addProduct', (req, res) => {
// Extract product data from the request body
const { name, quantity, price, image } = req.body;
const sql = 'INSERT INTO products (productName, quantity, price, image) VALUES (?, ?, ?, ?)';
// Insert the new product into the database
connection.query( sql , [name, quantity, price, image], (error, results) => {
if (error) {
// Handle any error that occurs during the database operation
console.error("Error adding product:", error);
res.send('Error adding product');
} else {
// Send a success response
res.redirect('/');
}
});
});

app.post('/editProduct/:id', (req, res) => {
const productId = req.params.id;
const { name, quantity, price } = req.body;
const sql = 'UPDATE products SET productName = ?, quantity = ?, price = ? WHERE productId = ?';

connection.query(sql, [name, quantity, price, productId], (error, results) => {
if (error) {
console.error('Error updating product:', error);
return res.send('Error updating product');
}

res.redirect('/');
});
});

app.get('/deleteProduct/:id', (req, res) => {
const productId = req.params.id;
const sql = 'DELETE FROM products WHERE productId = ?';

connection.query(sql, [productId], (error, results) => {
if (error) {
console.error('Error deleting product:', error);
return res.send('Error deleting product');
}

res.redirect('/');
});
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});