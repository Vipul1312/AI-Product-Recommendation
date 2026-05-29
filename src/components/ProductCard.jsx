function ProductCard({ product, highlighted = false }) {
  return (
    <div className={`card ${highlighted ? "highlighted" : ""}`}>
      <h3>{product.name}</h3>
      <p><strong>Brand:</strong> {product.brand}</p>
      <p><strong>Category:</strong> {product.category}</p>
      <p><strong>Price:</strong> ${product.price}</p>
      <p><strong>Rating:</strong> {product.rating}</p>
      <p>{product.description}</p>
    </div>
  );
}

export default ProductCard;
