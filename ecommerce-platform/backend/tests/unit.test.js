const { filterProducts, sortProducts } = require('../src/utils/productUtils');

describe('Product Utils', () => {
  const mockProducts = [
    { id: 1, name: 'A', price: 10, category: 'Cat1', createdAt: new Date('2026-01-01') },
    { id: 2, name: 'B', price: 20, category: 'Cat2', createdAt: new Date('2026-01-02') },
  ];

  test('filterProducts should filter by category', () => {
    const filtered = filterProducts(mockProducts, { category: 'Cat1' });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe(1);
  });

  test('sortProducts should sort by price high to low', () => {
    const sorted = sortProducts(mockProducts, 'price_desc');
    expect(sorted[0].price).toBe(20);
  });
});
