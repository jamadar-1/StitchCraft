// Frontend app - fetches products from backend API
const PRODUCTS_ENDPOINT = '/api/products';
const CHECKOUT_ENDPOINT = '/api/checkout';

const productsEl = document.getElementById('products');
const cartBtn = document.getElementById('cart-btn');
const cartDrawer = document.getElementById('cart-drawer');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutModal = document.getElementById('checkout-modal');
const checkoutForm = document.getElementById('checkout-form');
const cancelCheckout = document.getElementById('cancel-checkout');
const searchInput = document.getElementById('search');
const sortSelect = document.getElementById('sort');
const categorySelect = document.getElementById('category');

let PRODUCTS = [];
let cart = JSON.parse(localStorage.getItem('sc_cart') || '[]');

async function loadProducts(){
  try{
    const res = await fetch(PRODUCTS_ENDPOINT);
    PRODUCTS = await res.json();
    renderProducts(PRODUCTS);
  }catch(err){
    console.error('Failed loading products, falling back to bundled list', err);
    PRODUCTS = [{"id": 1, "title": "Classic White Shirt", "price": 799, "category": "Men", "img": "images/product1.svg", "desc": "Crisp classic white shirt, breathable cotton."}, {"id": 2, "title": "Denim Jacket", "price": 2499, "category": "Men", "img": "images/product2.svg", "desc": "Stylish denim jacket for all seasons."}, {"id": 3, "title": "Floral Summer Dress", "price": 1299, "category": "Women", "img": "images/product3.svg", "desc": "Lightweight flowy summer dress."}, {"id": 4, "title": "Black Trousers", "price": 999, "category": "Women", "img": "images/product4.svg", "desc": "Slim-fit smart trousers."}, {"id": 5, "title": "Casual Hoodie", "price": 1499, "category": "Unisex", "img": "images/product5.svg", "desc": "Comfortable hoodie for everyday."}, {"id": 6, "title": "Sneaker Shoes", "price": 1999, "category": "Unisex", "img": "images/product6.svg", "desc": "Trendy sneakers with cushioned sole."}];
    renderProducts(PRODUCTS);
  }
}

function renderProducts(list){
  productsEl.innerHTML = '';
  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'bg-white rounded shadow p-4 flex flex-col product-card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}" class="w-full h-48 object-cover rounded mb-3">
      <h3 class="font-semibold text-lg">${p.title}</h3>
      <p class="text-sm text-gray-600 flex-1">${p.desc}</p>
      <div class="mt-3 flex items-center justify-between">
        <div class="text-indigo-600 font-bold">₹${p.price}</div>
        <button data-id="${p.id}" class="add-btn py-1 px-3 rounded border">Add</button>
      </div>
    `;
    productsEl.appendChild(card);
  });
  document.querySelectorAll('.add-btn').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = Number(e.currentTarget.dataset.id);
      addToCart(id);
    });
  });
}

function addToCart(productId){
  const product = PRODUCTS.find(p=>p.id===productId);
  const existing = cart.find(i=>i.id===productId);
  if(existing){ existing.qty++; } else { cart.push({id:product.id, title:product.title, price:product.price, qty:1}); }
  saveCart();
  alert('Added to cart: ' + product.title);
}

function saveCart(){ localStorage.setItem('sc_cart', JSON.stringify(cart)); renderCart(); }

function renderCart(){
  cartItemsEl.innerHTML = '';
  let total = 0;
  cart.forEach(item=>{
    total += item.price * item.qty;
    const div = document.createElement('div');
    div.className = 'flex items-center justify-between';
    div.innerHTML = `
      <div>
        <div class="font-semibold">${item.title}</div>
        <div class="text-sm text-gray-600">₹${item.price} x ${item.qty}</div>
      </div>
      <div class="flex items-center space-x-2">
        <button class="decrease" data-id="${item.id}">-</button>
        <button class="increase" data-id="${item.id}">+</button>
        <button class="remove text-red-600" data-id="${item.id}">Remove</button>
      </div>
    `;
    cartItemsEl.appendChild(div);
  });
  cartCountEl.textContent = cart.reduce((s,i)=>s+i.qty,0) || 0;
  cartTotalEl.textContent = '₹' + total;
  document.querySelectorAll('.increase').forEach(b=>b.addEventListener('click', e=>{ updateQty(Number(e.target.dataset.id), 1); }));
  document.querySelectorAll('.decrease').forEach(b=>b.addEventListener('click', e=>{ updateQty(Number(e.target.dataset.id), -1); }));
  document.querySelectorAll('.remove').forEach(b=>b.addEventListener('click', e=>{ removeItem(Number(e.target.dataset.id)); }));
}

function updateQty(id, delta){
  const it = cart.find(i=>i.id===id); if(!it) return; it.qty += delta; if(it.qty <= 0) cart = cart.filter(i=>i.id!==id); saveCart();
}

function removeItem(id){ cart = cart.filter(i=>i.id!==id); saveCart(); }

cartBtn.addEventListener('click', ()=>{ cartDrawer.classList.add('show'); });
closeCartBtn.addEventListener('click', ()=>{ cartDrawer.classList.remove('show'); });

checkoutBtn.addEventListener('click', ()=>{ if(cart.length===0){ alert('Cart is empty'); return; } checkoutModal.style.display = 'flex'; });
cancelCheckout.addEventListener('click', ()=>{ checkoutModal.style.display = 'none'; });

checkoutForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const data = Object.fromEntries(new FormData(checkoutForm).entries());
  const orderPayload = {
    customer: data,
    items: cart,
    total: cart.reduce((s,i)=>s+i.price*i.qty,0),
    payment_method: data.payment
  };
  try{
    const res = await fetch(CHECKOUT_ENDPOINT, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(orderPayload)
    });
    const result = await res.json();
    if(result.status === 'paid'){ alert('Payment succeeded! Order ID: ' + result.order_id); cart = []; saveCart(); checkoutModal.style.display='none'; }
    else if(result.status === 'pending'){ alert('Payment pending. Order ID: ' + result.order_id); cart = []; saveCart(); checkoutModal.style.display='none'; }
    else { alert('Payment failed. Try again or choose COD.'); }
  }catch(err){
    console.error(err);
    alert('Checkout failed: ' + err.message);
  }
});

searchInput && searchInput.addEventListener('input', (e)=>{ const q = e.target.value.toLowerCase(); renderProducts(PRODUCTS.filter(p=>p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))); });
sortSelect && sortSelect.addEventListener('change', (e)=>{ const v = e.target.value; let sorted = [...PRODUCTS]; if(v==='price-asc') sorted.sort((a,b)=>a.price-b.price); else if(v==='price-desc') sorted.sort((a,b)=>b.price-a.price); renderProducts(sorted); });
categorySelect && categorySelect.addEventListener('change', (e)=>{ const v = e.target.value; renderProducts(v==='all' ? PRODUCTS : PRODUCTS.filter(p=>p.category===v)); });

loadProducts();
renderCart();
