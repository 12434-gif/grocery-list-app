import { useEffect, useState } from "react";
import axios from "axios";

function App() {

  // Store grocery items
  const [groceries, setGroceries] = useState([]);

  // Form data
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("");

  // Get data from MongoDB
  useEffect(() => {
    getGroceries();
  }, []);

  function getGroceries() {

    axios
      .get("http://localhost:5000/groceries")
      .then((response) => {
        setGroceries(response.data);
      })
      .catch((error) => {
        console.log(error);
      });
  }

  // Add grocery
  function addGrocery() {

    const grocery = {
      name: name,
      quantity: quantity,
      category: category,
      purchased: false
    };

    axios
      .post("http://localhost:5000/groceries", grocery)
      .then(() => {

        alert("Grocery Added!");

        setName("");
        setQuantity("");
        setCategory("");

        getGroceries();
      })
      .catch((error) => {
        console.log(error);
      });
  }

  // Delete grocery
  function deleteGrocery(id) {

    axios
      .delete("http://localhost:5000/groceries/" + id)
      .then(() => {

        alert("Grocery Deleted!");

        getGroceries();
      })
      .catch((error) => {
        console.log(error);
      });
  }

  // Mark purchased
  function purchaseGrocery(item) {

    const updatedItem = {
      name: item.name,
      quantity: item.quantity,
      category: item.category,
      purchased: true
    };

    axios
      .put(
        "http://localhost:5000/groceries/" + item._id,
        updatedItem
      )
      .then(() => {

        getGroceries();
      })
      .catch((error) => {
        console.log(error);
      });
  }

  return (

    <div className="container">

      <h1>Grocery List App</h1>

      <div className="form">

        <input
          type="text"
          placeholder="Grocery Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />

        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />

        <button onClick={addGrocery}>
          Add Grocery
        </button>

      </div>

      <h2>Grocery Items</h2>

      <table>

        <thead>

          <tr>
            <th>Name</th>
            <th>Quantity</th>
            <th>Category</th>
            <th>Purchased</th>
            <th>Action</th>
          </tr>

        </thead>

        <tbody>

          {groceries.map((item) => (

            <tr key={item._id}>

              <td>{item.name}</td>

              <td>{item.quantity}</td>

              <td>{item.category}</td>

              <td>
                {item.purchased
                  ? "Yes"
                  : "No"}
              </td>

              <td>

                {!item.purchased && (

                  <button
                    onClick={() =>
                      purchaseGrocery(item)
                    }
                  >
                    Purchased
                  </button>

                )}

                <button
                  className="delete"
                  onClick={() =>
                    deleteGrocery(item._id)
                  }
                >
                  Delete
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );
}

export default App;

