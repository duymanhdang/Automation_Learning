// The sample application that UI tasks test. It is drawn into an iframe by runner.js.
// bug = the mistake this copy contains; '' is the correct application.

const SHOP_STYLE = `
  body{font:15px system-ui,sans-serif;margin:0;padding:14px;color:#14213d;background:#fff}
  h1{font-size:19px;margin:0 0 10px} h2{font-size:16px;margin:14px 0 6px} h3{font-size:15px;margin:0}
  ul{list-style:none;margin:0;padding:0} li{display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid #dde4ee}
  li h3{flex:1} input{font:inherit;padding:5px 8px;width:150px} button{font:inherit;padding:5px 10px;cursor:pointer}
  [role=alert]{color:#c02626} .total{font-weight:700}`;

const SHOP_PRODUCTS = [
  { name: 'Mug', price: 15 },
  { name: 'Lamp', price: 45 },
  { name: 'Desk', price: 120 },
  { name: 'Desk lamp', price: 60 },
];

function drawShop(document, bug) {
  document.documentElement.lang = 'en';
  document.head.innerHTML = `<meta charset="utf-8"><style>${SHOP_STYLE}</style>`;
  document.body.innerHTML = `<h1>Small shop</h1>
    <label>Search <input id="search" type="text" placeholder="Product name"></label>
    <h2>Products</h2>
    <ul aria-label="Products"></ul>
    <section aria-label="Cart">
      <h2>Cart (<span data-testid="cart-count">0</span>)</h2>
      <ul aria-label="Cart items"></ul>
      <p class="total" data-testid="total">Total: $0</p>
      <label>Discount code <input id="code" type="text"></label>
      <button id="apply">Apply</button>
      <p role="alert" hidden></p>
      <button id="order" disabled>Place order</button>
    </section>
    <p role="status"></p>`;

  const $ = (selector) => document.querySelector(selector);
  const cart = [];
  let discount = 0;
  /** The page answers a little later, like a real application. */
  const later = (action) => setTimeout(action, 120);

  function drawProducts() {
    const query = $('#search').value;
    const matches = ({ name }) =>
      bug === 'search-case' ? name.includes(query) : name.toLowerCase().includes(query.trim().toLowerCase());
    $('[aria-label="Products"]').innerHTML = SHOP_PRODUCTS.filter(matches)
      .map(
        ({ name, price }) =>
          `<li><h3>${name}</h3><span>$${price}</span><button data-add="${name}">Add to cart</button></li>`,
      )
      .join('');
  }

  function drawCart({ keepTotal = false } = {}) {
    $('[aria-label="Cart items"]').innerHTML = cart
      .map(
        ({ name, price }, i) =>
          `<li><h3>${name}</h3><span>$${price}</span><button data-remove="${i}">Remove</button></li>`,
      )
      .join('');
    $('[data-testid="cart-count"]').textContent = bug === 'count' ? Math.min(cart.length, 1) : cart.length;
    $('#order').disabled = bug === 'order-empty' ? false : !cart.length;
    if (keepTotal) return;
    const sum = cart.reduce((total, { price }) => total + price, 0);
    $('[data-testid="total"]').textContent = `Total: $${sum - (sum * discount) / 100}`;
  }

  function applyCode() {
    const isValid = $('#code').value === 'SAVE10';
    discount = isValid ? (bug === 'discount' ? 1 : 10) : 0;
    const alert = $('[role=alert]');
    alert.textContent = 'This code is not valid';
    alert.hidden = isValid || bug === 'no-alert';
    drawCart();
  }

  $('#search').addEventListener('input', () => later(drawProducts));
  document.body.addEventListener('click', ({ target }) => {
    const { add, remove } = target.dataset;
    if (add) {
      later(() => {
        cart.push(SHOP_PRODUCTS.find(({ name }) => name === add));
        drawCart({ keepTotal: bug === 'total' && cart.length > 1 });
      });
    } else if (remove) {
      later(() => {
        cart.splice(Number(remove), 1);
        drawCart({ keepTotal: bug === 'remove' });
      });
    } else if (target.id === 'apply') later(applyCode);
    else if (target.id === 'order') {
      later(() => {
        $('[role=status]').textContent = bug === 'no-message' ? '' : 'Thank you for your order';
        if (bug !== 'cart-kept') cart.length = 0;
        drawCart();
      });
    }
  });
  drawProducts();
  drawCart();
}
