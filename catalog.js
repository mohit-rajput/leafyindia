const photoSources = {
  premium: { providedByOwner: true, source: 'https://www.leafy-india.com/', alt: 'Super Nigeen Premium saffron in an open glass jar, using the product image supplied by Leafy India on its original website' },
  kashmiri: { providedByOwner: true, source: 'https://www.leafy-india.com/', alt: 'Close-up of red Kashmiri saffron strands, using the product image supplied by Leafy India on its original website' },
  negin: { title: 'SuperNeginSaffron.jpg', author: 'Hoorgiss', source: 'https://commons.wikimedia.org/wiki/File:SuperNeginSaffron.jpg', alt: 'Reference photograph of Iranian Super Negin saffron in an open decorative container' },
  pushal: { providedByOwner: true, alt: 'Pushali saffron with red stigmas and yellow styles, photographed in close-up; image supplied by Leafy India' },
  sargol: { providedByOwner: true, alt: 'Close-up of red Sargol saffron stigmas; image supplied by Leafy India' },
  powder: { providedByOwner: true, alt: 'Saffron powder being sifted through a sieve; image supplied by Leafy India' },
  kashmiriPowder: { providedByOwner: true, alt: 'Kashmiri Saffron Powder in a sealed clear pouch; image supplied by Leafy India' },
  churaTexture: { title: 'Saffron textures.jpg', author: 'Fran\u00e7ois Nguyen', source: 'https://commons.wikimedia.org/wiki/File:Saffron_textures.jpg', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', illustrative: true, alt: 'Reference photograph of saffron strand texture, illustrative of Chura appearance; Kashmiri origin and Chura grade are not verified' },
  churaCuts: { title: 'Saffron-sargol-zafaranic.jpg', author: 'Baghgol', source: 'https://commons.wikimedia.org/wiki/File:Saffron-sargol-zafaranic.jpg', illustrative: true, alt: 'Reference photograph of short Iranian Sargol saffron stigmas, used as a visual reference for Irani Chura rather than a verified Chura product photo' }
};

export const products = [
  { id: 'super-nigeen-premium', name: 'Super Nigeen Premium', category: 'strands', bestseller: true, label: 'The finest selection', description: 'Exquisite, long deep-red strands with superior aroma, crafted for those who seek the finest saffron experience.', note: 'Long strands. Extraordinary aroma.', image: 'super-nigeen-premium.jpg', photo: photoSources.premium },
  { id: 'kashmiri-saffron', name: 'Kashmiri Saffron', category: 'strands', label: 'A traditional favourite', description: 'Authentic and powerful, known for its intense fragrance and natural colouring. Perfect for traditional richness.', note: 'Rich in colour. Rooted in tradition.', image: 'kashmiri-saffron.jpg', photo: photoSources.kashmiri },
  { id: 'super-nigeen', name: 'Super Nigeen', category: 'strands', label: 'Everyday indulgence', description: 'Carefully selected premium threads delivering excellent flavour, aroma, and colour for refined everyday use.', note: 'A little luxury for every day.', image: 'reference-super-negin.jpg', photo: photoSources.negin },
  { id: 'pushali', name: 'Pushali', category: 'strands', label: 'For your everyday rituals', description: 'A versatile grade with balanced colour and aroma, ideal for daily cooking and sweet preparations.', note: 'Balanced aroma. Beautiful flavour.', image: 'leafy-pushal.webp', photo: photoSources.pushal },
  { id: 'kashmiri-chura', name: 'Kashmiri Chura', category: 'cuts', label: 'Beautifully convenient', description: 'Finely cut saffron strands that dissolve quickly, offering convenience without compromising on quality.', note: 'Fine cuts. Full of character.', image: 'reference-saffron-texture.jpg', photo: photoSources.churaTexture },
  { id: 'irani-chura', name: 'Irani Chura', category: 'cuts', label: 'An everyday essential', description: 'Economical yet aromatic saffron cuts, perfect for regular use with consistent flavour.', note: 'Aromatic saffron, made accessible.', image: 'reference-saffron-cuts.jpg', photo: photoSources.churaCuts },
  { id: 'sargol-saffron', name: 'Sargol Saffron', category: 'strands', label: 'Distinctive red stigmas', description: 'Red saffron stigmas in the Sargol style, bringing characteristic saffron aroma and colour to rice dishes, desserts, and warm drinks.', note: 'Red stigmas. Distinctive character.', image: 'leafy-sargol-saffron.jpg', photo: photoSources.sargol },
  { id: 'saffron-powder', name: 'Saffron Powder', category: 'powders', label: 'Conveniently ground', description: 'Saffron in a ground form for easy incorporation into your recipes. Ask our team about ingredients, preparation, and available pack sizes.', note: 'Ground saffron for your favourite recipes.', image: 'leafy-saffron-powder.jpg', photo: photoSources.powder },
  { id: 'kashmiri-saffron-powder', name: 'Kashmiri Saffron Powder', category: 'powders', label: 'A Kashmiri favourite', description: 'Our Kashmiri saffron powder variety, offered in a convenient ground form. Speak to our team about ingredients, pack sizes, and current availability.', note: 'Kashmiri character. Conveniently ground.', image: 'leafy-kashmiri-saffron-powder.jpg', photo: photoSources.kashmiriPowder }
];

export function filterProducts(category = 'all', query = '') {
  const search = query.trim().toLowerCase();
  return products.filter(product =>
    (category === 'all' || product.category === category) &&
    `${product.name} ${product.description}`.toLowerCase().includes(search)
  );
}

export function validateEnquiry(items) {
  return Array.isArray(items) && items.every(item =>
    item && products.some(product => product.id === item.id) &&
    Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 99
  ) && new Set(items.map(item => item.id)).size === items.length;
}

export function enquiryUrl(items = [], message = '') {
  if (!validateEnquiry(items)) throw new Error('Invalid enquiry items.');
  const lines = items.map(item => {
    const product = products.find(product => product.id === item.id);
    return `- ${product.name} (quantity: ${item.quantity})`;
  });
  const text = [
    'Hello Leafy India! I would like to enquire about your saffron.',
    ...lines,
    items.length ? 'Please share available pack sizes, prices, and delivery details.' : '',
    message.trim()
  ].filter(Boolean).join('\n');
  return `https://wa.me/918104979038?text=${encodeURIComponent(text)}`;
}
