
import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [groceries, setGroceries] = useState([]);
  const [input, setInput] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('Other');
  const [price, setPrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [purchasedBy, setPurchasedBy] = useState('');
  const [editId, setEditId] = useState(null);

  const API_URL = (
    import.meta.env.VITE_API_URL || 'http://localhost:5000'
  ).replace(/\/$/, '');

  // Get all groceries
  useEffect(() => {
    fetchGroceries();
  }, []);

  const fetchGroceries = async () => {
    try {
      const response = await axios.get(`${API_URL}/groceries`);
      setGroceries(response.data);
    } catch (error) {
      console.error('Error fetching groceries:', error);
    }
  };

  // Clear form
  const resetForm = () => {
    setInput('');
    setQuantity('');
    setCategory('Other');
    setPrice('');
    setPurchaseDate('');
    setPurchasedBy('');
    setEditId(null);
  };

  // Add or Update grocery
  const saveGrocery = async (e) => {
    e.preventDefault();

    if (!input.trim()) {
      alert('Please enter item name');
      return;
    }

    const groceryData = {
      name: input.trim(),
      quantity: Number(quantity) || 1,
      category,
      price: Number(price) || 0,
      purchaseDate,
      purchasedBy
    };

    try {
      if (editId !== null) {
        const response = await axios.patch(
          `${API_URL}/groceries/${editId}`,
          groceryData
        );

        setGroceries((prev) =>
          prev.map((item) =>
            String(item._id || item.id) === String(editId)
              ? (response.data || { ...item, ...groceryData })
              : item
          )
        );

        alert('Grocery updated successfully!');
      } else {
        const response = await axios.post(
          `${API_URL}/groceries`,
          {
            ...groceryData,
            purchased: false
          }
        );

        setGroceries((prev) => [...prev, response.data]);

        alert('Grocery added successfully!');
      }

      resetForm();
    } catch (error) {
      console.error('Error saving grocery:', error);
      alert('Unable to save grocery. Please check the server.');
    }
  };

  // Edit grocery
  const editGrocery = (item) => {
    setEditId(item._id || item.id);
    setInput(item.name || '');
    setQuantity(String(item.quantity || 1));
    setCategory(item.category || 'Other');
    setPrice(String(item.price ?? 0));
    setPurchaseDate(item.purchaseDate || '');
    setPurchasedBy(item.purchasedBy || '');
  };

  // Delete grocery
  const deleteGrocery = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/groceries/${id}`);

      setGroceries((prev) =>
        prev.filter(
          (item) => String(item._id || item.id) !== String(id)
        )
      );

      if (String(editId) === String(id)) {
        resetForm();
      }
    } catch (error) {
      console.error('Error deleting grocery:', error);
      alert('Unable to delete grocery');
    }
  };

  // Mark grocery as purchased
  const togglePurchased = async (item) => {
    const id = item._id || item.id;
    const updatedStatus = !item.purchased;

    try {
      const response = await axios.patch(
        `${API_URL}/groceries/${id}`,
        { purchased: updatedStatus }
      );

      setGroceries((prev) =>
        prev.map((grocery) => {
          if (
            String(grocery._id || grocery.id) === String(id)
          ) {
            return response.data || {
              ...grocery,
              purchased: updatedStatus
            };
          }

          return grocery;
        })
      );
    } catch (error) {
      console.error('Error updating purchase status:', error);
      alert('Unable to update purchase status');
    }
  };

  return (
    <div className="app">

      <h1>Grocery List</h1>

      {/* Grocery Form */}
      <form onSubmit={saveGrocery} className="form">

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add item..."
          className="input"
        />

        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          min="1"
          placeholder="Quantity"
          className="input"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input"
        >
          <option value="Other">Other</option>
          <option value="Fruits">Fruits</option>
          <option value="Vegetables">Vegetables</option>
          <option value="Dairy">Dairy</option>
          <option value="Meat">Meat</option>
          <option value="Grains">Grains</option>
        </select>

        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price (₹)"
          min="0"
          className="input"
        />

        <input
          type="date"
          value={purchaseDate}
          onChange={(e) => setPurchaseDate(e.target.value)}
          className="input"
        />

        <input
          type="text"
          value={purchasedBy}
          onChange={(e) => setPurchasedBy(e.target.value)}
          placeholder="Purchased by"
          className="input"
        />

        <button type="submit" className="button">
          {editId !== null ? 'Update' : 'Add'}
        </button>

        {editId !== null && (
          <button
            type="button"
            onClick={resetForm}
            className="cancel-btn"
          >
            Cancel
          </button>
        )}

      </form>

      {/* Grocery List */}
      <ul className="list">

        {groceries.map((item) => {
          const itemId = item._id || item.id;

          return (
            <li
              key={itemId}
              className={`list-item ${
                item.purchased ? 'purchased' : ''
              }`}
            >

              <input
                type="checkbox"
                checked={Boolean(item.purchased)}
                onChange={() => togglePurchased(item)}
                className="checkbox"
              />

              <div className="item-info">

                <span className="item-name">
                  {item.name}
                </span>

                <span className="item-details">
                  Qty: {item.quantity} | {item.category}
                </span>

                <span className="item-details">
                  Price: ₹{item.price || 0}
                </span>

                <span className="item-details">
                  Purchase Date: {item.purchaseDate || 'Not added'}
                </span>

                <span className="item-details">
                  Purchased By: {item.purchasedBy || 'Not added'}
                </span>

              </div>

              <div className="actions">

                <button
                  type="button"
                  onClick={() => editGrocery(item)}
                  className="edit-btn"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => deleteGrocery(itemId)}
                  className="delete-btn"
                >
                  Delete
                </button>

              </div>

            </li>
          );
        })}

      </ul>

    </div>
  );
}

export default App;
