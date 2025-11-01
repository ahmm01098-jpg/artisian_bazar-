
document.addEventListener('DOMContentLoaded', ()=>{
  // page nav transitions
  document.querySelectorAll('a[data-nav]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href');
      if(!href || href.startsWith('#')) return;
      e.preventDefault();
      document.documentElement.classList.add('fade-out');
      setTimeout(()=> location.href = href, 280);
    });
  });
  document.documentElement.classList.remove('fade-out');

  // product thumbnails gallery
  const main = document.querySelector('.gallery-main img');
  if(main){
    document.querySelectorAll('.thumb').forEach(t=>{
      t.addEventListener('click', ()=>{ main.src = t.dataset.src; });
    });
  }

  // Cart functionality
  const CART_KEY = 'ab_cart_v1';
  function loadCart(){ try{ return JSON.parse(localStorage.getItem(CART_KEY))||[] }catch(e){return []} }
  function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

  // add to cart buttons
  document.querySelectorAll('.add-cart').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.dataset.id;
      const title = btn.dataset.title;
      const price = parseFloat(btn.dataset.price);
      let cart = loadCart();
      const existing = cart.find(i=>i.id==id);
      if(existing){ existing.qty += 1; } else { cart.push({id, title, price, qty:1}); }
      saveCart(cart);
      btn.textContent = 'Added ✓';
      setTimeout(()=> btn.textContent = 'Add to cart', 900);
      // update cart count badge
      updateCartCount();
    });
  });

  // update cart count
  function updateCartCount(){
    const cart = loadCart();
    const total = cart.reduce((s,i)=>s+i.qty,0);
    const el = document.getElementById('cart-count');
    if(el) el.textContent = total;
  }
  updateCartCount();

  // If on cart page, render items
  if(document.getElementById('cart-root')){
    const root = document.getElementById('cart-root');
    function render(){
      const cart = loadCart();
      if(cart.length===0){ root.innerHTML = '<p>العربة فارغة.</p>'; return; }
      let html = '<table class="cart-table"><thead><tr><th>المنتج</th><th>السعر</th><th>الكمية</th><th>المجموع</th><th></th></tr></thead><tbody>';
      cart.forEach(item=>{
        html += `<tr data-id="${item.id}"><td>${item.title}</td><td>$${item.price.toFixed(2)}</td><td><input class="qty" type="number" min="1" value="${item.qty}"></td><td>$${(item.price*item.qty).toFixed(2)}</td><td><button class="remove-btn">إزالة</button></td></tr>`;
      });
      html += `</tbody></table><div style="margin-top:12px"><strong>الإجمالي: $${cart.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2)}</strong> <button id="checkout" class="cta" style="margin-left:12px">Checkout</button></div>`;
      root.innerHTML = html;
      // attach events
      root.querySelectorAll('.remove-btn').forEach(b=>{ b.addEventListener('click', (e)=>{ const id = e.target.closest('tr').dataset.id; let c = loadCart(); c = c.filter(i=>i.id!=id); saveCart(c); render(); updateCartCount(); }); });
      root.querySelectorAll('.qty').forEach(input=>{ input.addEventListener('change', (e)=>{ const tr = e.target.closest('tr'); const id = tr.dataset.id; let c = loadCart(); const it = c.find(i=>i.id==id); if(it){ it.qty = Math.max(1, parseInt(e.target.value)||1); saveCart(c); render(); updateCartCount(); } }); });
      const ck = document.getElementById('checkout');
      if(ck) ck.addEventListener('click', ()=>{ alert('Checkout simulated — order stored in LocalStorage.'); localStorage.setItem('ab_last_order', JSON.stringify(loadCart())); localStorage.removeItem(CART_KEY); render(); updateCartCount(); });
    }
    render();
  }

  // If on product page, pre-fill add-cart button dataset via script variables in HTML
  const addBtn = document.querySelector('.add-cart[data-id]');
  if(addBtn){ /* nothing special here; data set in HTML */ }
});
