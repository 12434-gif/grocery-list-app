import { useState, useEffect } from 'react'
import axios from 'axios'
import '../frontend/src/App.css'

function App() {
  const [groceries, setGroceries] = useState([])
  const [input, setInput] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [category, setCategory] = useState('Other')

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  useEffect(() => {
    fetchGroceries()
  }, [])

  const fetchGroceries = async () => {
    try {
      const response = await axios.get(`${API_URL}/groceries`)
      setGroceries(response.data)
    } catch (error) {
      console.error('Error fetching groceries:', error)
    }
  }

  const addGrocery = async (e) => {
    e.preventDefault()
    if (!input.trim()) return

    try {
      const response = await axios.post(`${API_URL}/groceries`, {
        name: input,
        quantity: parseInt(quantity),
        category,
        purchased: false,
      })
      setGroceries([...groceries, response.data])
      setInput('')
      setQuantity(1)
      setCategory('Other')
    } catch (error) {
      console.error('Error adding grocery:', error)
    }
  }

  const deleteGrocery = async (id) => {
    try {
      await axios.delete(`${API_URL}/groceries/${id}`)
      setGroceries(groceries.filter((item) => item._id !== id))
    } catch (error) {
      console.error('Error deleting grocery:', error)
    }
  }

  const togglePurchased = async (id, purchased) => {
    try {
      const response = await axios.put(`${API_URL}/groceries/${id}`, {
        purchased: !purchased,
      })
      setGroceries(groceries.map((item) => (item._id === id ? response.data : item)))
    } catch (error) {
      console.error('Error updating grocery:', error)
    }
  }

  return (
    <div className="app">
      <h1>Grocery List</h1>

      <form onSubmit={addGrocery} className="form">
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
          className="input"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
          <option>Other</option>
          <option>Fruits</option>
          <option>Vegetables</option>
          <option>Dairy</option>
          <option>Meat</option>
          <option>Grains</option>
        </select>
        <button type="submit" className="button">Add</button>
      </form>

      <ul className="list">
        {groceries.map((item) => (
          <li key={item._id} className={`list-item ${item.purchased ? 'purchased' : ''}`}>
            <input
              type="checkbox"
              checked={item.purchased}
              onChange={() => togglePurchased(item._id, item.purchased)}
              className="checkbox"
            />
            <div className="item-info">
              <span className="item-name">{item.name}</span>
              <span className="item-details">Qty: {item.quantity} | {item.category}</span>
            </div>
            <button onClick={() => deleteGrocery(item._id)} className="delete-btn">Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
