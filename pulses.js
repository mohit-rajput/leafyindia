import './navigation.js';
import { setupCollection } from './collection.js';
import { pulses, pulseCategories, filterPulses, pulseEnquiryUrl } from './pulses-catalog.js';

setupCollection({
  name: 'pulses',
  products: pulses,
  categories: pulseCategories,
  filterProducts: filterPulses,
  enquiryUrl: pulseEnquiryUrl,
  imageFolder: 'pulses'
});

// Rides the bicycle along the story track as the milestones scroll into view.
const story = document.querySelector('#pulse-story');
if (story && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const stepsList = story.querySelector('.ps-steps');
  const steps = [...stepsList.children];
  let frame = 0;
  const update = () => {
    frame = 0;
    const bounds = stepsList.getBoundingClientRect();
    const ride = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - bounds.top) / (bounds.height + window.innerHeight * 0.35)));
    story.style.setProperty('--ride', ride.toFixed(4));
    steps.forEach((step, index) => step.classList.toggle('is-reached', ride >= index / (steps.length - 1) - 0.001));
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  story.classList.add('is-live');
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
}
