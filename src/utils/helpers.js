const formatMessage = (message) => {
  return message.trim().replace(/\s+/g, ' ');
};

const handleError = (error) => {
  console.error('An error occurred:', error);
  return 'Something went wrong. Please try again later.';
};

const isValidProductId = (productId, products) => {
  return products.hasOwnProperty(productId);
};

export { formatMessage, handleError, isValidProductId };