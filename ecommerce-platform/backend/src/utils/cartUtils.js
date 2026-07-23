function summarizeCart(items) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.product.price, 0)
  const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 12
  const total = subtotal + shipping

  return {
    itemsCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: Number(subtotal.toFixed(2)),
    shipping: Number(shipping.toFixed(2)),
    total: Number(total.toFixed(2)),
  }
}

module.exports = {
  summarizeCart,
}
