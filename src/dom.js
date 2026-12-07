/**
 * Safe DOM element builder using createElement and textContent only.
 * Never uses innerHTML or insertAdjacentHTML.
 */

export function createElement(tag, options = {}) {
  const el = document.createElement(tag);

  if (options.className) {
    el.className = options.className;
  }

  if (options.text !== undefined && options.text !== null) {
    el.textContent = String(options.text);
  }

  if (options.attrs) {
    for (const [key, value] of Object.entries(options.attrs)) {
      if (value !== undefined && value !== null) {
        el.setAttribute(key, String(value));
      }
    }
  }

  if (options.dataset) {
    for (const [key, value] of Object.entries(options.dataset)) {
      if (value !== undefined && value !== null) {
        el.dataset[key] = String(value);
      }
    }
  }

  if (options.children) {
    for (const child of options.children) {
      if (child) {
        el.appendChild(child);
      }
    }
  }

  return el;
}

export function replaceChildrenWithFragment(container, nodes) {
  const fragment = document.createDocumentFragment();
  for (const node of nodes) {
    if (node) {
      fragment.appendChild(node);
    }
  }
  container.replaceChildren(fragment);
}
