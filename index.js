
import { useState, useEffect } from "react";

function ProductList() {
  // Declare your states here
  const [products, setProducts] = useState([]);
  const  [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  // Fetch API here
  useEffect(() => {
    const fetchProducts = async()=>{
        try{
            setLoading(true);
        const response = await fetch("https://dummyjson.com/products");
        if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        setProducts(data.products);
        }catch(error){
            setError(error.message);
        }finally{
            setLoading(false);
        }
    }
     fetchProducts();
  },[]);

  // Search functionality here
    const filteredProducts = products.filter((product) =>
        product.title.toLowerCase().includes(search.toLowerCase())
    );
 if (loading) {
    return <p>Loading users...</p>;
  }

  // 5. Error state
  if (error) {
    return <p>Error: {error}</p>;
  }
  // Render UI here
  return(
    <main>
          {/* Search Input */}
      <input
        type="text"
        placeholder="Search users by name..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
        <ul>
            {filteredProducts.length === 0 ? (
        <p>No Product found.</p>
      ) : (
            filteredProducts.map((product) => (
                <div key={product.id}>
                    <h3>{product.title}</h3>
                    <p>{product.price}</p>
                </div>
            ))
        )}
        </ul>
    </main>
  )

}

export default ProductList;