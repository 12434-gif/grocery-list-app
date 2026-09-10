import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [groceries, setGroceries] = useState([])
  const [input, setInput] = useState('')
  const [quantity, setQuantity] = useState('')
  const [category, setCategory] = useState('Other')

  // NEW FIELDS
  const [price, setPrice] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [purchasedBy, setPurchasedBy] = useState('')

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

        // NEW FIELDS
        price: Number(price) || 0,
        purchaseDate: purchaseDate,
        purchasedBy: purchasedBy,

        purchased: false
      })

      setGroceries(prev => [...prev, response.data])

      // Clear form
      setInput('')
      setQuantity('')
      setCategory('Other')
      setPrice('')
      setPurchaseDate('')
      setPurchasedBy('')

    } catch (error) {
      console.error('Error adding grocery:', error)
    }
  }

  const deleteGrocery = async (id) => {
    try {
      await axios.delete(`${API_URL}/groceries/${id}`)

      setGroceries(prev =>
        prev.filter(item => (item._id || item.id) !== id)
      )
    } catch (error) {
      console.error('Error deleting grocery:', error)
    }
  }

  const togglePurchased = async (item) => {
    const id = item._id || item.id
    const updatedStatus = !item.purchased

    try {
      const response = await axios.patch(
        `${API_URL}/groceries/${id}`,
        {
          purchased: updatedStatus
        }
      )

      setGroceries(prev =>
        prev.map(g => {
          if ((g._id || g.id) === id) {
            return response.data &&
              typeof response.data === 'object' &&
              (response.data._id || response.data.id)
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

        {/* ITEM NAME */}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add item..."
          className="input"
        />

        {/* QUANTITY */}
        <input
          type="number"
          value={quantity}
          onChange={(e) =>
            setQuantity(
              e.target.value === ''
                ? ''
                : Math.max(1, parseInt(e.target.value) || 1)
            )
          }
          min="1"
          placeholder="Quantity"
          className="input"
        />

        {/* CATEGORY */}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input"
        >
          <option>Other</option>
          <option>Fruits</option>
          <option>Vegetables</option>
          <option>Dairy</option>
          <option>Meat</option>
          <option>Grains</option>
        </select>

        {/* PRICE - NEW */}
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price (₹)"
          min="0"
          className="input"
        />

        {/* PURCHASE DATE - NEW */}
        <input
          type="date"
          value={purchaseDate}
          onChange={(e) => setPurchaseDate(e.target.value)}
          className="input"
        />

        {/* PURCHASED BY - NEW */}
        <input
          type="text"
          value={purchasedBy}
          onChange={(e) => setPurchasedBy(e.target.value)}
          placeholder="Purchased by"
          className="input"
        />

        <button type="submit" className="button">
          Add
        </button>

      </form>

      <ul className="list">

        {groceries.map((item) => {

          const itemId = item._id || item.id

          return (

            <li
              key={itemId}
              className={`list-item ${item.purchased ? 'purchased' : ''}`}
            >

              {/* CHECKBOX */}
              <input
                type="checkbox"
                checked={Boolean(item.purchased)}
                onChange={() => togglePurchased(item)}
                className="checkbox"
              />

              <div className="item-info">

                {/* ITEM NAME */}
                <span className="item-name">
                  {item.name}
                </span>

                {/* OLD DETAILS */}
                <span className="item-details">
                  Qty: {item.quantity} | {item.category}
                </span>

                {/* NEW DETAILS */}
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

              <button
                onClick={() => deleteGrocery(itemId)}
                className="delete-btn"
              >
                Delete
              </button>

            </li>

          )
        })}

      </ul>

    </div>
  )
}

export default App
