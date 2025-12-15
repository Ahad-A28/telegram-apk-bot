const fs = require('fs');
const path = require('path');

const FILE_PATH = path.resolve(__dirname, '../data/products.json');

function getProducts() {
  return JSON.parse(fs.readFileSync(FILE_PATH, 'utf8'));
}

function updateProduct(appId, data) {
  const products = getProducts();

  products[appId] = {
    ...(products[appId] || { id: appId }),
    ...data,
  };

  fs.writeFileSync(FILE_PATH, JSON.stringify(products, null, 2));
}

function deleteProduct(appId) {
  const products = getProducts();
  
  if (products[appId]) {
    delete products[appId];
    fs.writeFileSync(FILE_PATH, JSON.stringify(products, null, 2));
    return true;
  }
  
  return false;
}

module.exports = { getProducts, updateProduct, deleteProduct };
