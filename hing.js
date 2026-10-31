import './navigation.js';
import { setupCollection } from './collection.js';
import { hingProducts, hingCategories, filterHing, hingEnquiryUrl } from './hing-catalog.js';

setupCollection({
  name: 'hing',
  products: hingProducts,
  categories: hingCategories,
  filterProducts: filterHing,
  enquiryUrl: hingEnquiryUrl,
  imageFolder: 'hing',
  referencePhotos: true
});
