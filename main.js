document.addEventListener("DOMContentLoaded", () => {
  /* 1. Menu mobile */
  const menuBtn = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });

  /* 2. Ảnh chưa có file -> ẩn ảnh lỗi, hiện nền gạch chéo thay thế */
  document.querySelectorAll("img").forEach(img => {
    img.addEventListener("error", () => { img.style.visibility = "hidden"; });
  });

  /* 3. Giỏ hàng (lưu trong localStorage, key "cart") */
  const countEl = document.getElementById("cart-count");
  const fmt = n => n.toLocaleString("vi-VN") + "đ";
  const getCart = () => { try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; } };
  const saveCart = c => { localStorage.setItem("cart", JSON.stringify(c)); updateCount(); };
  const updateCount = () => { countEl.textContent = getCart().reduce((s, i) => s + i.qty, 0); };
  updateCount();

  document.querySelectorAll(".add").forEach(btn => {
    btn.addEventListener("click", () => {
      const { name, price, img } = btn.dataset;
      const cart = getCart();
      const item = cart.find(i => i.name === name);
      if (item) item.qty++; else cart.push({ name, price: Number(price), img, qty: 1 });
      saveCart(cart);
      btn.textContent = "Đã thêm ✓";
      setTimeout(() => (btn.textContent = "Thêm vào giỏ"), 1200);
    });
  });

  /* Trang giỏ hàng */
  const itemsEl = document.getElementById("cart-items");
  if (itemsEl) {
    const wrap = document.getElementById("cart-wrap");
    const emptyBox = document.getElementById("cart-empty");
    const student = document.getElementById("student");
    const msg = document.getElementById("order-msg");

    const el = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    };

    const render = () => {
      const cart = getCart();
      emptyBox.hidden = cart.length > 0;
      wrap.hidden = cart.length === 0;
      itemsEl.innerHTML = "";

      cart.forEach((item, idx) => {
        const row = el("div", "cart-row");
        const thumb = el("div", "cart-thumb");
        const img = document.createElement("img");
        img.src = item.img; img.alt = item.name;
        img.addEventListener("error", () => { img.style.visibility = "hidden"; });
        thumb.appendChild(img);

        const info = el("div", "cart-info");
        info.append(el("strong", "", item.name), el("span", "tag", fmt(item.price)));

        const qty = el("div", "qty");
        const minus = el("button", "", "−"); minus.setAttribute("aria-label", "Giảm số lượng");
        const plus = el("button", "", "+"); plus.setAttribute("aria-label", "Tăng số lượng");
        minus.type = plus.type = "button";
        minus.onclick = () => { if (cart[idx].qty > 1) cart[idx].qty--; saveCart(cart); render(); };
        plus.onclick = () => { cart[idx].qty++; saveCart(cart); render(); };
        qty.append(minus, el("span", "", String(item.qty)), plus);

        const lineTotal = el("div", "line-total", fmt(item.price * item.qty));
        const del = el("button", "remove", "Xóa");
        del.type = "button";
        del.onclick = () => { cart.splice(idx, 1); saveCart(cart); render(); };

        row.append(thumb, info, qty, lineTotal, del);
        itemsEl.appendChild(row);
      });

      const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
      const dis = student.checked ? Math.round(sub * 0.05) : 0;
      document.getElementById("sum-sub").textContent = fmt(sub);
      document.getElementById("sum-dis").textContent = dis ? "-" + fmt(dis) : "0đ";
      document.getElementById("sum-total").textContent = fmt(sub - dis);
    };

    student.addEventListener("change", render);
    document.getElementById("clear").addEventListener("click", () => { saveCart([]); msg.textContent = ""; render(); });
    document.getElementById("checkout").addEventListener("click", () => {
      saveCart([]);
      render();
      emptyBox.hidden = false;
      emptyBox.querySelector("p").textContent = "Đặt hàng thành công. Chúng tôi sẽ liên hệ xác nhận sớm.";
    });
    render();
  }

  /* 4. Tìm kiếm + lọc danh mục (trang Sản phẩm) */
  const list = document.getElementById("product-list");
  if (list) {
    const search = document.getElementById("search");
    const category = document.getElementById("category");
    const empty = document.getElementById("empty");
    const cards = [...list.querySelectorAll(".card")];

    const params = new URLSearchParams(location.search);
    if (params.get("cat")) category.value = params.get("cat");

    const filter = () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      cards.forEach(c => {
        const ok = (category.value === "all" || c.dataset.cat === category.value)
                && c.dataset.name.toLowerCase().includes(q);
        c.hidden = !ok;
        if (ok) shown++;
      });
      empty.hidden = shown > 0;
    };
    search.addEventListener("input", filter);
    category.addEventListener("change", filter);
    filter();
  }

  /* 5. Kiểm tra form liên hệ */
  const form = document.getElementById("contact-form");
  if (form) {
    const msg = document.getElementById("form-msg");
    form.addEventListener("submit", e => {
      e.preventDefault();
      const { name, email, message } = form.elements;
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value);
      if (!name.value.trim() || !emailOk || !message.value.trim()) {
        msg.textContent = "Vui lòng nhập đủ họ tên, email hợp lệ và nội dung.";
        msg.className = "form-msg error";
        return;
      }
      msg.textContent = "Đã gửi tin nhắn. Chúng tôi sẽ liên hệ sớm.";
      msg.className = "form-msg ok";
      form.reset();
    });
  }
});

/* ================= ANIMATION ================= */
document.addEventListener("DOMContentLoaded", () => {
  /* Header đổ bóng khi cuộn */
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Hiện dần khi cuộn tới: tiêu đề, danh mục, card (so le từng cái) */
  const items = document.querySelectorAll(".section h1, .section h2, .cats a, .card, .perks div, .about p, .contact form");
  items.forEach((el, i) => {
    el.classList.add("reveal");
    el.style.transitionDelay = (i % 4) * 90 + "ms";
  });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add("show"));
  }

  /* Số trên giỏ hàng nảy lên khi thêm sản phẩm */
  const cartNum = document.getElementById("cart-count");
  document.querySelectorAll(".add").forEach(btn => {
    btn.addEventListener("click", () => {
      cartNum.classList.remove("bump");
      void cartNum.offsetWidth;      // khởi động lại animation
      cartNum.classList.add("bump");
    });
  });
});
