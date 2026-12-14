
import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [groceries, setGroceries] = useState([])
  const [input, setInput] = useState('')
  const [quantity, setQuantity] = useState('')
  const [category, setCategory] = useState('Other')
  const [price, setPrice] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [purchasedBy, setPurchasedBy] = useState('')
  const [editId, setEditId] = useState(null)

  const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

  useEffect(() => {
    fetchGroceries()
  }, [])

  const fetchGroceries = async () => {
    try {
      const res = await axios.get(`${API_URL}/groceries`)
      setGroceries(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  const resetForm = () => {
    setInput('')
    setQuantity('')
    setCategory('Other')
    setPrice('')
    setPurchaseDate('')
    setPurchasedBy('')
    setEditId(null)
  }

  const addGrocery = async (e) => {
    e.preventDefault()
    if (!input.trim()) return

    const data = {
      name: input.trim(),
      quantity: Number(quantity) || 1,
      category,
      price: Number(price) || 0,
      purchaseDate,
      purchasedBy
    }

    try {
      if (editId) {
        const oldItem = groceries.find(item => item._id === editId)
        const res = await axios.put(`${API_URL}/groceries/${editId}`, {
          ...data,
          purchased: oldItem?.purchased || false
        })

        setGroceries(prev => prev.map(item =>
          item._id === editId ? res.data : item
        ))
      } else {
        const res = await axios.post(`${API_URL}/groceries`, {
          ...data,
          purchased: false
        })
        setGroceries(prev => [...prev, res.data])
      }
      resetForm()
    } catch (error) {
      console.error(error)
      alert('Unable to save grocery')
    }
  }

  const editGrocery = (item) => {
    setEditId(item._id)
    setInput(item.name || '')
    setQuantity(item.quantity || 1)
    setCategory(item.category || 'Other')
    setPrice(item.price ?? '')
    setPurchaseDate(item.purchaseDate || '')
    setPurchasedBy(item.purchasedBy || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteGrocery = async (id) => {
    if (!window.confirm('Delete this item?')) return
    try {
      await axios.delete(`${API_URL}/groceries/${id}`)
      setGroceries(prev => prev.filter(item => item._id !== id))
      if (editId === id) resetForm()
    } catch (error) {
      console.error(error)
    }
  }

  const togglePurchased = async (item) => {
    try {
      const res = await axios.patch(`${API_URL}/groceries/${item._id}`, {
        purchased: !item.purchased
      })
      setGroceries(prev => prev.map(g =>
        g._id === item._id ? res.data : g
      ))
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="app">
      <h1>Grocery List</h1>
      <p className="subtitle">Manage Your Daily Grocery Items</p>

      <form onSubmit={addGrocery} className="form">
        <input className="input" placeholder="Add item..."
          value={input} onChange={e => setInput(e.target.value)} required />

        <input className="input" type="number" placeholder="Quantity"
          min="1" value={quantity}
          onChange={e => setQuantity(e.target.value)} />

        <select className="input" value={category}
          onChange={e => setCategory(e.target.value)}>
          <option>Other</option>
          <option>Fruits</option>
          <option>Vegetables</option>
          <option>Dairy</option>
          <option>Meat</option>
          <option>Grains</option>
        </select>

        <input className="input" type="number" placeholder="Price (₹)"
          min="0" value={price}
          onChange={e => setPrice(e.target.value)} />

        <input className="input" type="date"
          value={purchaseDate}
          onChange={e => setPurchaseDate(e.target.value)} />

        <input className="input" placeholder="Purchased by"
          value={purchasedBy}
          onChange={e => setPurchasedBy(e.target.value)} />

        <button className="button" type="submit">
          {editId ? 'Update' : 'Add'}
        </button>

        {editId && (
          <button type="button" className="cancel" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <h2>My Grocery Items ({groceries.length})</h2>

      <ul className="list">
        {groceries.map(item => (
          <li key={item._id}
            className={`list-item ${item.purchased ? 'purchased' : ''}`}>

            <input type="checkbox" className="checkbox"
              checked={!!item.purchased}
              onChange={() => togglePurchased(item)} />

            <div className="item-info">
              <span className="item-name">{item.name}</span>
              <span className="item-details">
                Qty: {item.quantity} | {item.category}
              </span>
              <span className="item-details">Price: ₹{item.price || 0}</span>
              <span className="item-details">
                Purchase Date: {item.purchaseDate || 'Not added'}
              </span>
              <span className="item-details">
                Purchased By: {item.purchasedBy || 'Not added'}
              </span>
            </div>

            <div className="actions">
              <button type="button" className="edit"
                onClick={() => editGrocery(item)}>Edit</button>

              <button type="button" className="delete"
                onClick={() => deleteGrocery(item._id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
