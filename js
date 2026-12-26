const h = React.createElement, { useState, useEffect } = React;
function App() {
  const [sweets, setSweets] = useState([]), [cart, setCart] = useState({}), [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/sweets").then(r => r.json()).then(setSweets).catch(() => setMsg("Could not load sweets")); }, []);
  const change = (id, d) => setCart(c => ({ ...c, [id]: Math.max(0, (c[id] || 0) + d) }));
  const total = sweets.reduce((t, s) => t + s.price * (cart[s.id] || 0), 0);
  async function order(e) {
    e.preventDefault();
    const body = { ...Object.fromEntries(new FormData(e.target)), cart };
    const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    setMsg(res.ok ? `Order placed. Total ₹${data.total}` : data.error);
    if (res.ok) setCart({});
  }
  return h("main", null,
    h("h1", null, "Happy Delights"),
    h("ul", null, sweets.map(s => h("li", { key: s.id },
      h("span", null, `${s.name}, ₹${s.price} per 250 g`),
      h("button", { onClick: () => change(s.id, -1), "aria-label": `Remove ${s.name}` }, "−"),
      h("b", null, cart[s.id] || 0),
      h("button", { onClick: () => change(s.id, 1), "aria-label": `Add ${s.name}` }, "+")))),
    h("h2", null, `Total: ₹${total}`),
    h("form", { onSubmit: order },
      h("input", { name: "name", placeholder: "Your name", required: true }),
      h("input", { name: "phone", placeholder: "Phone", pattern: "[0-9]{10}", required: true }),
      h("button", { disabled: !total }, "Place order")),
    h("p", { role: "status" }, msg));
}
ReactDOM.createRoot(document.getElementById("root")).render(h(App));
