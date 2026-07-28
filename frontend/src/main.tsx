import React from 'react'
import ReactDOM from 'react-dom/client'

function App(){
  return (
    <div style={{padding:20,fontFamily:'Arial'}}>
      <h1>Shegokar Caterers — Frontend (placeholder)</h1>
      <p>Use this scaffold to build the customer pages: Menu, Cart, Checkout, Order Status.</p>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
