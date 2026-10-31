import { toHindi } from './i18n-hi.js';

const STORAGE_KEY = 'leafy-language';
const ATTRIBUTES = ['alt', 'placeholder', 'aria-label', 'title'];
const SKIPPED = 'script,style,noscript,textarea,template,[data-i18n-skip]';
const root = document.documentElement;
const textMemory = new WeakMap();
const attributeMemory = new WeakMap();
const titleElement = document.querySelector('title');
let language = readLanguage();

function readLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'hi' ? 'hi' : 'en';
  } catch (error) {
    return 'en';
  }
}

function saveLanguage() {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch (error) {
    console.error('Unable to remember the language choice:', error);
  }
}

// Remembers each string's English original so switching back restores it exactly.
function localise(entry, current) {
  if (!entry || (current !== entry.en && current !== entry.hi)) {
    const hindi = toHindi(current);
    if (hindi === null) return null;
    entry = { en: current, hi: hindi };
  }
  return entry;
}

function updateText(node) {
  const entry = localise(textMemory.get(node), node.data);
  if (!entry) return textMemory.delete(node);
  textMemory.set(node, entry);
  const wanted = language === 'hi' ? entry.hi : entry.en;
  if (node.data !== wanted) node.data = wanted;
}

function updateAttribute(element, attribute) {
  const value = element.getAttribute(attribute);
  if (value === null) return;
  const memory = attributeMemory.get(element) || new Map();
  const entry = localise(memory.get(attribute), value);
  if (!entry) return memory.delete(attribute);
  memory.set(attribute, entry);
  attributeMemory.set(element, memory);
  const wanted = language === 'hi' ? entry.hi : entry.en;
  if (value !== wanted) element.setAttribute(attribute, wanted);
}

const isSkipped = element => !element || Boolean(element.closest(SKIPPED));

function translateTree(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (!isSkipped(node.parentElement)) updateText(node);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || isSkipped(node)) return;
  ATTRIBUTES.forEach(attribute => updateAttribute(node, attribute));
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: item => item.nodeType === Node.ELEMENT_NODE && item.matches(SKIPPED) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  for (let item = walker.nextNode(); item; item = walker.nextNode()) {
    if (item.nodeType === Node.TEXT_NODE) updateText(item);
    else ATTRIBUTES.forEach(attribute => updateAttribute(item, attribute));
  }
}

function renderSwitch() {
  document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
}

function applyLanguage() {
  root.lang = language;
  translateTree(document.body);
  if (titleElement && titleElement.firstChild) updateText(titleElement.firstChild);
  renderSwitch();
  root.classList.remove('i18n-pending');
  document.dispatchEvent(new CustomEvent('leafy:languagechange', { detail: { language } }));
}

export function getLanguage() {
  return language;
}

export function setLanguage(next) {
  if (next !== 'en' && next !== 'hi') return;
  language = next;
  saveLanguage();
  applyLanguage();
}

function addSwitch() {
  const header = document.querySelector('.site-header');
  if (!header || header.querySelector('.lang-switch')) return;
  const group = document.createElement('div');
  group.className = 'lang-switch';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Language / भाषा');
  group.dataset.i18nSkip = '';
  group.innerHTML = '<button type="button" data-language="en" lang="en" aria-label="English">EN</button><button type="button" data-language="hi" lang="hi" aria-label="हिंदी">हिंदी</button>';
  group.addEventListener('click', event => {
    const button = event.target.closest('[data-language]');
    if (button) setLanguage(button.dataset.language);
  });
  const actions = header.querySelector('.header-actions');
  if (actions) actions.prepend(group);
  else header.append(group);
}

// Product cards, pop-ups and messages are added after load, so translate them as they appear.
new MutationObserver(records => {
  if (language !== 'hi') return;
  records.forEach(record => {
    if (record.type === 'childList') record.addedNodes.forEach(translateTree);
    else if (record.type === 'characterData' && !isSkipped(record.target.parentElement)) updateText(record.target);
    else if (record.type === 'attributes' && !isSkipped(record.target)) updateAttribute(record.target, record.attributeName);
  });
}).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });

addSwitch();
if (language === 'hi') applyLanguage();
else renderSwitch();
