import { ORDERS_DATA, ORDER_STATUSES } from './data.js';
import { createElement, replaceChildrenWithFragment } from './dom.js';

const DEFAULT_STATE = {
  searchQuery: '',
  category: 'all',
  status: 'All',
  preset: 'all',
  sortField: 'date',
  sortDirection: 'desc',
  selectedOrderId: null
};

const state = { ...DEFAULT_STATE };
let lastFocusedElement = null;

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const integerFormatter = new Intl.NumberFormat('en-US');

const elements = {
  kpiGrid: document.getElementById('kpi-grid'),
  searchInput: document.getElementById('search-input'),
  categorySelect: document.getElementById('category-select'),
  statusFilterGroup: document.getElementById('status-filter-group'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  exportCsvBtn: document.getElementById('export-csv-btn'),
  presetNav: document.getElementById('preset-nav'),
  sidebarSummary: document.getElementById('sidebar-summary'),
  resultsSummary: document.getElementById('results-summary'),
  sortIndicator: document.getElementById('sort-indicator'),
  tableCard: document.getElementById('table-container'),
  ordersTbody: document.getElementById('orders-tbody'),
  mobileCards: document.getElementById('mobile-cards'),
  emptyState: document.getElementById('empty-state'),
  sortButtons: Array.from(document.querySelectorAll('.sort-btn')),
  drawerBackdrop: document.getElementById('drawer-backdrop'),
  orderDrawer: document.getElementById('order-drawer'),
  drawerTitle: document.getElementById('drawer-title'),
  drawerBody: document.getElementById('drawer-body'),
  drawerCloseBtn: document.getElementById('drawer-close-btn')
};

function getUniqueCategories() {
  return Array.from(new Set(ORDERS_DATA.map((order) => order.category))).sort();
}

function getStatusClassName(status) {
  switch (status) {
    case 'Fulfilled':
      return 'status-text status-fulfilled';
    case 'Shipped':
      return 'status-text status-shipped';
    case 'Processing':
      return 'status-text status-processing';
    case 'Cancelled':
      return 'status-text status-cancelled';
    default:
      return 'status-text';
  }
}

function getFilteredOrders() {
  const query = state.searchQuery.trim().toLowerCase();

  return ORDERS_DATA.filter((order) => {
    if (state.preset === 'high-value' && order.total < 300) {
      return false;
    }

    if (state.category !== 'all' && order.category !== state.category) {
      return false;
    }

    if (state.status !== 'All' && order.status !== state.status) {
      return false;
    }

    if (query) {
      const searchable = [
        order.id,
        order.customer,
        order.email,
        order.city,
        order.product,
        order.category,
        order.status
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

function getSortedOrders(orders) {
  const multiplier = state.sortDirection === 'asc' ? 1 : -1;
  const field = state.sortField;

  return [...orders].sort((a, b) => {
    const valA = a[field];
    const valB = b[field];

    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * multiplier;
    }

    return String(valA).localeCompare(String(valB)) * multiplier;
  });
}

function computeKpis(filteredOrders) {
  const count = filteredOrders.length;
  const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
  const totalUnits = filteredOrders.reduce((sum, order) => sum + order.items, 0);
  const avgOrderValue = count > 0 ? totalRevenue / count : 0;
  const avgUnitsPerOrder = count > 0 ? totalUnits / count : 0;

  const fulfilledOrShippedCount = filteredOrders.filter(
    (order) => order.status === 'Fulfilled' || order.status === 'Shipped'
  ).length;
  const processingCount = filteredOrders.filter((order) => order.status === 'Processing').length;
  const fulfillmentRate = count > 0 ? (fulfilledOrShippedCount / count) * 100 : 0;

  return {
    count,
    totalOrders: ORDERS_DATA.length,
    totalRevenue,
    totalUnits,
    avgOrderValue,
    avgUnitsPerOrder,
    fulfilledOrShippedCount,
    processingCount,
    fulfillmentRate
  };
}

function hasActiveFilters() {
  return (
    state.searchQuery.trim() !== '' ||
    state.category !== 'all' ||
    state.status !== 'All' ||
    state.preset !== 'all' ||
    state.sortField !== DEFAULT_STATE.sortField ||
    state.sortDirection !== DEFAULT_STATE.sortDirection
  );
}

function populateCategoryOptions() {
  const categories = getUniqueCategories();
  const nodes = [
    createElement('option', {
      text: 'All Categories',
      attrs: { value: 'all' }
    }),
    ...categories.map((category) =>
      createElement('option', {
        text: category,
        attrs: { value: category }
      })
    )
  ];

  replaceChildrenWithFragment(elements.categorySelect, nodes);
}

function renderStatusFilters() {
  const buttons = ORDER_STATUSES.map((status) => {
    const isActive = state.status === status;
    const btn = createElement('button', {
      className: isActive ? 'segmented-btn is-active' : 'segmented-btn',
      text: status,
      attrs: {
        type: 'button',
        'aria-pressed': String(isActive)
      },
      dataset: { status }
    });

    btn.addEventListener('click', () => {
      state.status = status;
      if (status === 'Processing') {
        state.preset = 'processing';
      } else if (status === 'Fulfilled') {
        state.preset = 'fulfilled';
      } else if (state.preset === 'processing' || state.preset === 'fulfilled') {
        state.preset = 'all';
      }
      render();
    });

    return btn;
  });

  replaceChildrenWithFragment(elements.statusFilterGroup, buttons);
}

function renderKpiCards(kpis) {
  const sharePercent =
    kpis.totalOrders > 0 ? Math.round((kpis.count / kpis.totalOrders) * 100) : 0;

  const cardsData = [
    {
      label: 'Filtered Orders',
      value: integerFormatter.format(kpis.count),
      meta: `${integerFormatter.format(kpis.totalUnits)} units · ${sharePercent}% of ${kpis.totalOrders} total`
    },
    {
      label: 'Total Revenue',
      value: currencyFormatter.format(kpis.totalRevenue),
      meta: kpis.count > 0 ? 'Gross value of matching orders' : 'No matching order revenue'
    },
    {
      label: 'Average Order Value',
      value: currencyFormatter.format(kpis.avgOrderValue),
      meta: `Avg ${kpis.avgUnitsPerOrder.toFixed(1)} units per order`
    },
    {
      label: 'Fulfilled & Shipped',
      value: `${kpis.fulfillmentRate.toFixed(1)}%`,
      meta: `${kpis.fulfilledOrShippedCount} completed · ${kpis.processingCount} processing`
    }
  ];

  const cardNodes = cardsData.map((card) =>
    createElement('article', {
      className: 'kpi-card',
      children: [
        createElement('p', { className: 'kpi-label', text: card.label }),
        createElement('p', { className: 'kpi-value', text: card.value }),
        createElement('p', { className: 'kpi-meta', text: card.meta })
      ]
    })
  );

  replaceChildrenWithFragment(elements.kpiGrid, cardNodes);
}

function renderSidebarSummary(kpis) {
  const summaryRows = [
    { label: 'Matching Orders', value: `${kpis.count} / ${kpis.totalOrders}` },
    { label: 'Filtered Revenue', value: currencyFormatter.format(kpis.totalRevenue) },
    { label: 'Units Shown', value: integerFormatter.format(kpis.totalUnits) }
  ];

  const rowNodes = summaryRows.map((row) =>
    createElement('div', {
      className: 'sidebar-stat-row',
      children: [
        createElement('span', { className: 'sidebar-stat-label', text: row.label }),
        createElement('span', { className: 'sidebar-stat-value', text: row.value })
      ]
    })
  );

  replaceChildrenWithFragment(elements.sidebarSummary, rowNodes);
}

function renderDesktopTable(orders) {
  const rowNodes = orders.map((order) => {
    const tr = createElement('tr', {
      attrs: {
        tabindex: '0',
        'aria-label': `Inspect order ${order.id} for ${order.customer}`
      },
      dataset: { orderId: order.id },
      children: [
        createElement('td', { className: 'cell-order-id', text: order.id }),
        createElement('td', {
          children: [
            createElement('div', {
              className: 'cell-customer',
              children: [
                createElement('span', { className: 'customer-name', text: order.customer }),
                createElement('span', { className: 'customer-city', text: order.city })
              ]
            })
          ]
        }),
        createElement('td', {
          className: 'cell-product',
          text: order.product,
          attrs: { title: order.product }
        }),
        createElement('td', { className: 'cell-category', text: order.category }),
        createElement('td', { className: 'cell-date', text: order.date }),
        createElement('td', { className: 'cell-numeric', text: String(order.items) }),
        createElement('td', {
          className: 'cell-numeric cell-total',
          text: currencyFormatter.format(order.total)
        }),
        createElement('td', {
          children: [
            createElement('span', {
              className: getStatusClassName(order.status),
              text: order.status
            })
          ]
        })
      ]
    });

    tr.addEventListener('click', () => openOrderDrawer(order.id, tr));
    tr.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openOrderDrawer(order.id, tr);
      }
    });

    return tr;
  });

  replaceChildrenWithFragment(elements.ordersTbody, rowNodes);
}

function renderMobileCards(orders) {
  const cardNodes = orders.map((order) => {
    const card = createElement('button', {
      className: 'mobile-order-card',
      attrs: { type: 'button' },
      children: [
        createElement('div', {
          className: 'mobile-order-top',
          children: [
            createElement('span', { className: 'cell-order-id', text: order.id }),
            createElement('span', {
              className: getStatusClassName(order.status),
              text: order.status
            })
          ]
        }),
        createElement('h3', { className: 'mobile-order-title', text: order.product }),
        createElement('div', {
          className: 'mobile-order-meta',
          children: [
            createElement('span', { text: order.customer }),
            createElement('span', { text: '·', attrs: { 'aria-hidden': 'true' } }),
            createElement('span', { text: order.category }),
            createElement('span', { text: '·', attrs: { 'aria-hidden': 'true' } }),
            createElement('span', { text: order.date })
          ]
        }),
        createElement('div', {
          className: 'mobile-order-bottom',
          children: [
            createElement('span', {
              className: 'customer-city',
              text: `${order.items} ${order.items === 1 ? 'unit' : 'units'} · ${order.city}`
            }),
            createElement('span', {
              className: 'cell-numeric cell-total',
              text: currencyFormatter.format(order.total)
            })
          ]
        })
      ]
    });

    card.addEventListener('click', () => openOrderDrawer(order.id, card));
    return card;
  });

  replaceChildrenWithFragment(elements.mobileCards, cardNodes);
}

function renderEmptyState(isEmpty) {
  elements.tableCard.classList.toggle('is-empty', isEmpty);
  elements.emptyState.hidden = !isEmpty;

  if (!isEmpty) {
    replaceChildrenWithFragment(elements.emptyState, []);
    return;
  }

  const clearBtn = createElement('button', {
    className: 'btn btn-primary',
    text: 'Clear All Filters',
    attrs: { type: 'button' }
  });
  clearBtn.addEventListener('click', resetAllFilters);

  const nodes = [
    createElement('h3', { className: 'empty-title', text: 'No matching orders found' }),
    createElement('p', {
      className: 'empty-description',
      text: 'Try adjusting your search keywords, category selection, or fulfillment status filter.'
    }),
    clearBtn
  ];

  replaceChildrenWithFragment(elements.emptyState, nodes);
}

function updateSortHeaders() {
  const fieldLabels = {
    id: 'Order ID',
    customer: 'Customer',
    product: 'Primary Item',
    category: 'Category',
    date: 'Order Date',
    items: 'Units',
    total: 'Total',
    status: 'Status'
  };

  for (const btn of elements.sortButtons) {
    const field = btn.dataset.sort;
    const isSorted = field === state.sortField;
    const arrow = btn.querySelector('.sort-arrow');
    const th = btn.closest('th');

    btn.classList.toggle('is-sorted', isSorted);
    if (th) {
      th.setAttribute(
        'aria-sort',
        isSorted ? (state.sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'
      );
    }

    if (arrow) {
      arrow.textContent = isSorted ? (state.sortDirection === 'asc' ? '↑' : '↓') : '';
    }
  }

  const dirLabel = state.sortDirection === 'asc' ? 'ascending' : 'descending';
  elements.sortIndicator.textContent = `Sorted by ${fieldLabels[state.sortField]} (${dirLabel})`;
}

function updateNavigationStates() {
  const navButtons = elements.presetNav.querySelectorAll('.nav-item');
  for (const btn of navButtons) {
    const isActive = btn.dataset.preset === state.preset;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-current', isActive ? 'page' : 'false');
  }
}

function renderOrderDrawer(order) {
  elements.drawerTitle.textContent = order.id;

  const createDetailRow = (term, value, extraClass = '') =>
    createElement('div', {
      className: 'detail-row',
      children: [
        createElement('dt', { className: 'detail-term', text: term }),
        createElement('dd', {
          className: extraClass ? `detail-value ${extraClass}` : 'detail-value',
          text: value
        })
      ]
    });

  const sections = [
    createElement('section', {
      className: 'drawer-section',
      children: [
        createElement('h4', { className: 'drawer-section-title', text: 'Fulfillment & Pricing' }),
        createElement('dl', {
          className: 'detail-list',
          children: [
            createDetailRow('Status', order.status, getStatusClassName(order.status)),
            createDetailRow('Order Date', order.date, 'detail-value-mono'),
            createDetailRow('Category', order.category),
            createDetailRow('Item', order.product),
            createDetailRow('Units', String(order.items), 'detail-value-mono'),
            createDetailRow('Unit Price', currencyFormatter.format(order.unitPrice), 'detail-value-mono'),
            createDetailRow('Order Total', currencyFormatter.format(order.total), 'detail-value-mono')
          ]
        })
      ]
    }),
    createElement('section', {
      className: 'drawer-section',
      children: [
        createElement('h4', { className: 'drawer-section-title', text: 'Customer & Payment' }),
        createElement('dl', {
          className: 'detail-list',
          children: [
            createDetailRow('Customer', order.customer),
            createDetailRow('Email', order.email),
            createDetailRow('Destination', order.city),
            createDetailRow('Payment Method', order.paymentMethod)
          ]
        })
      ]
    }),
    createElement('section', {
      className: 'drawer-section',
      children: [
        createElement('h4', { className: 'drawer-section-title', text: 'Handling Notes' }),
        createElement('p', {
          className: 'section-subtitle',
          text: order.notes
        })
      ]
    })
  ];

  replaceChildrenWithFragment(elements.drawerBody, sections);
}

function openOrderDrawer(orderId, triggerEl) {
  const order = ORDERS_DATA.find((item) => item.id === orderId);
  if (!order) {
    return;
  }

  lastFocusedElement = triggerEl || document.activeElement;
  state.selectedOrderId = orderId;
  renderOrderDrawer(order);

  elements.drawerBackdrop.hidden = false;
  elements.orderDrawer.hidden = false;
  elements.drawerCloseBtn.focus();
}

function closeOrderDrawer() {
  state.selectedOrderId = null;
  elements.drawerBackdrop.hidden = true;
  elements.orderDrawer.hidden = true;

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

function resetAllFilters() {
  state.searchQuery = DEFAULT_STATE.searchQuery;
  state.category = DEFAULT_STATE.category;
  state.status = DEFAULT_STATE.status;
  state.preset = DEFAULT_STATE.preset;
  state.sortField = DEFAULT_STATE.sortField;
  state.sortDirection = DEFAULT_STATE.sortDirection;

  elements.searchInput.value = '';
  elements.categorySelect.value = 'all';
  render();
}

function exportFilteredCsv() {
  const orders = getSortedOrders(getFilteredOrders());
  const headers = [
    'Order ID',
    'Customer',
    'Email',
    'City',
    'Product',
    'Category',
    'Order Date',
    'Units',
    'Unit Price',
    'Total',
    'Status'
  ];

  const escapeCsvCell = (value) => {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...orders.map((order) =>
      [
        order.id,
        order.customer,
        order.email,
        order.city,
        order.product,
        order.category,
        order.date,
        order.items,
        order.unitPrice.toFixed(2),
        order.total.toFixed(2),
        order.status
      ]
        .map(escapeCsvCell)
        .join(',')
    )
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'kestrel-orders.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function render() {
  const filtered = getFilteredOrders();
  const sorted = getSortedOrders(filtered);
  const kpis = computeKpis(filtered);

  renderStatusFilters();
  renderKpiCards(kpis);
  renderSidebarSummary(kpis);
  renderDesktopTable(sorted);
  renderMobileCards(sorted);
  renderEmptyState(sorted.length === 0);
  updateSortHeaders();
  updateNavigationStates();

  elements.resultsSummary.textContent = `Showing ${sorted.length} of ${ORDERS_DATA.length} orders`;
  elements.resetFiltersBtn.disabled = !hasActiveFilters();
  elements.exportCsvBtn.disabled = sorted.length === 0;
}

function bindEvents() {
  elements.searchInput.addEventListener('input', (event) => {
    state.searchQuery = event.target.value;
    render();
  });

  elements.categorySelect.addEventListener('change', (event) => {
    state.category = event.target.value;
    render();
  });

  elements.resetFiltersBtn.addEventListener('click', resetAllFilters);
  elements.exportCsvBtn.addEventListener('click', exportFilteredCsv);

  for (const btn of elements.sortButtons) {
    btn.addEventListener('click', () => {
      const field = btn.dataset.sort;
      if (!field) {
        return;
      }

      if (state.sortField === field) {
        state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortField = field;
        state.sortDirection = field === 'date' || field === 'total' || field === 'items' ? 'desc' : 'asc';
      }
      render();
    });
  }

  elements.presetNav.addEventListener('click', (event) => {
    const button = event.target.closest('.nav-item');
    if (!button) {
      return;
    }

    const preset = button.dataset.preset;
    if (!preset) {
      return;
    }

    state.preset = preset;
    if (preset === 'processing') {
      state.status = 'Processing';
    } else if (preset === 'fulfilled') {
      state.status = 'Fulfilled';
    } else {
      state.status = 'All';
    }
    render();
  });

  elements.drawerCloseBtn.addEventListener('click', closeOrderDrawer);
  elements.drawerBackdrop.addEventListener('click', closeOrderDrawer);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !elements.orderDrawer.hidden) {
      closeOrderDrawer();
    }
  });
}

function init() {
  populateCategoryOptions();
  bindEvents();
  render();
}

init();
