import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [groceries, setGroceries] = useState([])
  const [input, setInput] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [category, setCategory] = useState('Other')

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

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
        name: input.trim(),
        quantity: Number(quantity) || 1,
        category: category,
        purchased: false
      })
      setGroceries(prev => [...prev, response.data])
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
      setGroceries(prev => prev.filter(item => (item._id || item.id) !== id))
    } catch (error) {
      console.error('Error deleting grocery:', error)
    }
  }

  const togglePurchased = async (item) => {
    const id = item._id || item.id
    const updatedStatus = !item.purchased

    try {
      const response = await axios.patch(`${API_URL}/groceries/${id}`, {
        purchased: updatedStatus
      })

      setGroceries(prev =>
        prev.map(g => {
          if ((g._id || g.id) === id) {
            return response.data && typeof response.data === 'object' && (response.data._id || response.data.id)
              ? response.data
              : { ...g, purchased: updatedStatus }
          }
          return g
        })
      )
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
          onChange={(e) => setQuantity(e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value) || 1))}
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
        {groceries.map((item) => {
          const itemId = item._id || item.id
          return (
            <li key={itemId} className={`list-item ${item.purchased ? 'purchased' : ''}`}>
              <input
                type="checkbox"
                checked={Boolean(item.purchased)}
                onChange={() => togglePurchased(item)}
                className="checkbox"
              />
              <div className="item-info">
                <span className="item-name">{item.name}</span>
                <span className="item-details">Qty: {item.quantity} | {item.category}</span>
              </div>
              <button onClick={() => deleteGrocery(itemId)} className="delete-btn">Delete</button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default App