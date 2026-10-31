export const hingCategories = [
  { id: 'all', name: 'All hing' },
  { id: 'everyday', name: 'Powder & granules' },
  { id: 'resin', name: 'Resins & extracts' }
];

export const hingProducts = [
  { id: 'hing-powder', name: 'Hing Powder', category: 'everyday', image: 'powder.jpg', description: 'A finely ground form of asafoetida for adding a distinctive savoury aroma to dals, vegetable dishes, and tempering.' },
  { id: 'hing-granules', name: 'Hing Granules', category: 'everyday', image: 'granules.jpg', description: 'Asafoetida in a granular form. Ask our team about the blend, strength, and preparation guidance for your recipes.' },
  { id: 'raw-hing', name: 'Raw Hing', category: 'resin', image: 'raw.jpg', description: 'Resin-form asafoetida for those who prefer a traditional ingredient. Confirm the grade and preparation method with our team.' },
  { id: 'asafoetida-oleoresin', name: 'Asafoetida Oleoresin', category: 'resin', image: 'oleoresin.jpg', description: 'An asafoetida concentrate for formulation enquiries. Our team can confirm specifications, intended use, and handling details.' }
];

export function filterHing(category = 'all', query = '') {
  const search = query.trim().toLowerCase();
  return hingProducts.filter(product =>
    (category === 'all' || product.category === category) &&
    `${product.name} ${product.description}`.toLowerCase().includes(search)
  );
}

export function hingEnquiryUrl(id) {
  const product = hingProducts.find(item => item.id === id);
  if (!product) throw new Error('Unknown hing product.');
  const text = `Hello Leafy India! I would like to enquire about ${product.name}. Please share availability, ingredients, intended use, pack sizes, current prices, and delivery details.`;
  return `https://wa.me/918104979038?text=${encodeURIComponent(text)}`;
}
