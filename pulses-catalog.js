export const pulseCategories = [
  { id: 'all', name: 'All pulses' },
  { id: 'arhar', name: 'Arhar' },
  { id: 'chana', name: 'Chana' },
  { id: 'chola', name: 'Chola' },
  { id: 'kabuli', name: 'Kabuli chana' },
  { id: 'masoor', name: 'Malka & masoor' },
  { id: 'matar', name: 'Matar' },
  { id: 'moong', name: 'Moong' },
  { id: 'moth', name: 'Moth' },
  { id: 'rajma', name: 'Rajma' },
  { id: 'urad', name: 'Urad' }
];

export const pulses = [
  { id: 'arhar-dal', name: 'Arhar Dal', category: 'arhar', image: 'arhardal.jpg', source: 'arhardal', description: 'A familiar favourite for comforting everyday dal and traditional family meals.' },
  { id: 'chana-dal', name: 'Chana Dal', category: 'chana', image: 'channadal.webp', source: 'chanadal', description: 'Split chickpeas for hearty dals, savoury preparations, and much-loved sweets.' },
  { id: 'black-chana', name: 'Black Chana', category: 'chana', image: 'blackchana1.webp', source: 'blackchana', description: 'Whole dark chickpeas for curries, chaat, and satisfying home-cooked meals.' },
  { id: 'chola-mogar', name: 'Chola Mogar', category: 'chola', image: 'cholamogar.png', source: 'cholamogar', description: 'A mogar variety from the Leafy India collection, ready to find a place in your pantry.' },
  { id: 'chola-dal', name: 'Chola Dal', category: 'chola', image: 'choladal.jpg', source: 'choladal', description: 'A split pulse for everyday dal preparations and homestyle cooking.' },
  { id: 'kabuli-chana', name: 'Kabuli Chana', category: 'kabuli', image: 'kabulichana.jpg', source: 'kabulichana', description: 'White chickpeas for classic chole, fresh salads, and creamy hummus.' },
  { id: 'malka', name: 'Malka', category: 'masoor', image: 'malka.jpg', source: 'malka', description: 'A pantry staple for warming dals and simple, flavourful meals.' },
  { id: 'masoor-dal', name: 'Masoor Dal', category: 'masoor', image: 'masoordal.jpg', source: 'masoordal', description: 'A versatile lentil for everyday dal, soups, and comforting one-pot recipes.' },
  { id: 'black-masoor', name: 'Black Masoor', category: 'masoor', image: 'blackmasoor.jpg', source: 'blackmasoor', description: 'Whole masoor with its skin, for hearty textures and slow-simmered dals.' },
  { id: 'white-matar', name: 'White Matar', category: 'matar', image: 'whitematar.png', source: 'matar', description: 'Dried white peas for ragda, chaat, and traditional pea curries.' },
  { id: 'green-pichka-matar', name: 'Green Pichka Matar', category: 'matar', image: 'greenpichkamatar.jpg', source: 'greenpichkamatar', description: 'Green peas from the Leafy India collection for your favourite everyday preparations.' },
  { id: 'moong-dal', name: 'Moong Dal', category: 'moong', image: 'moongdal.webp', source: 'moongdal', description: 'A kitchen classic for homestyle dal, khichdi, and comforting meals.' },
  { id: 'moong-mogar', name: 'Moong Mogar', category: 'moong', image: 'moongmogarmedium.jpg', source: 'moongmogar', description: 'Yellow moong for savoury chilla, soft khichdi, and festive halwa.' },
  { id: 'moong-sabut', name: 'Moong Sabut', category: 'moong', image: 'greenmoong.jpg', source: 'moongsabut', description: 'Whole green moong for curries, salads, and everyday home cooking.' },
  { id: 'moth-sabut', name: 'Moth Sabut', category: 'moth', image: 'mothsabut.webp', source: 'moth', description: 'Whole moth beans for rustic dals and traditional Rajasthani preparations.' },
  { id: 'jammu-rajma', name: 'Jammu Rajma', category: 'rajma', image: 'rajmajammu.webp', source: 'jammurajma', description: 'A rajma variety for rich gravies and a comforting plate of rajma chawal.' },
  { id: 'rajma-capsule', name: 'Rajma Capsule', category: 'rajma', image: 'rajcaps.jpg', source: 'rajmacapsule', description: 'Kidney beans for slow-cooked curries, wholesome bowls, and family favourites.' },
  { id: 'chitra-rajma', name: 'Chitra Rajma', category: 'rajma', image: 'chitraRajma.jpg', source: 'rajmachitra', description: 'Speckled kidney beans that bring character to your favourite rajma recipe.' },
  { id: 'urad-dal', name: 'Urad Dal', category: 'urad', image: 'blackuraddal.png', source: 'uraddal', description: 'Split urad for homestyle dals and a range of traditional preparations.' },
  { id: 'urad-mogar', name: 'Urad Mogar', category: 'urad', image: 'uradmogar.jpg', source: 'uradmogar', description: 'White urad for batters, soft idlis, crisp dosas, and savoury vadas.' },
  { id: 'urad-sabut', name: 'Urad Sabut', category: 'urad', image: 'uradsabut.jpg', source: 'uradsabut', description: 'Whole black urad for slow-simmered dal makhani and rich, comforting meals.' }
];

export function filterPulses(category = 'all', query = '') {
  const search = query.trim().toLowerCase();
  return pulses.filter(pulse =>
    (category === 'all' || pulse.category === category) &&
    `${pulse.name} ${pulse.description}`.toLowerCase().includes(search)
  );
}

export function pulseEnquiryUrl(id) {
  const product = pulses.find(pulse => pulse.id === id);
  if (!product) throw new Error('Unknown pulse product.');
  const message = `Hello Leafy India! I would like to enquire about ${product.name}. Please share available grades, pack sizes, current prices, minimum order quantities, and delivery options.`;
  return `https://wa.me/918104979038?text=${encodeURIComponent(message)}`;
}
