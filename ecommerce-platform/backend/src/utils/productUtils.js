function normalizeProducts(products) {
  return products.map((product) => ({
    ...product,
    price: Number(product.price),
    rating: Number(product.rating),
    stock: Number(product.stock),
    featured: Boolean(product.featured),
  }))
}

function sortProducts(products, sortBy = 'featured') {
  const items = [...products]

  const comparators = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating,
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    price_asc: (a, b) => a.price - b.price,
    price_desc: (a, b) => b.price - a.price,
    rating_desc: (a, b) => b.rating - a.rating,
    name_asc: (a, b) => a.name.localeCompare(b.name),
  }

  const comparator = comparators[sortBy] || comparators.featured
  return items.sort(comparator)
}

function filterProducts(products, query = {}) {
  const search = String(query.search || '').trim().toLowerCase()
  const category = String(query.category || '').trim().toLowerCase()
  const minPrice = query.minPrice === undefined ? null : Number(query.minPrice)
  const maxPrice = query.maxPrice === undefined ? null : Number(query.maxPrice)
  const featuredOnly = String(query.featured || '').toLowerCase() === 'true'

  return products.filter((product) => {
    const matchesSearch =
      !search ||
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search)
    const matchesCategory = !category || product.category.toLowerCase() === category
    const matchesMin = minPrice === null || product.price >= minPrice
    const matchesMax = maxPrice === null || product.price <= maxPrice
    const matchesFeatured = !featuredOnly || product.featured

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMin &&
      matchesMax &&
      matchesFeatured
    )
  })
}

function paginateProducts(products, page = 1, limit = 6) {
  const safePage = Math.max(1, Number(page) || 1)
  const safeLimit = Math.max(1, Number(limit) || 6)
  const totalItems = products.length
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit))
  const start = (safePage - 1) * safeLimit

  return {
    items: products.slice(start, start + safeLimit),
    pagination: {
      page: safePage,
      limit: safeLimit,
      totalItems,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPreviousPage: safePage > 1,
    },
  }
}

module.exports = {
  filterProducts,
  normalizeProducts,
  paginateProducts,
  sortProducts,
}
