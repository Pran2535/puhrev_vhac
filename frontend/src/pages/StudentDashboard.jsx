import React, { useEffect, useState } from "react";
import axios from "axios";
import PuBot from "./pubot";

const API = "http://localhost:5000/api";

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState("menu");
  const [menuType, setMenuType] = useState(null);
  const [menuCategory, setMenuCategory] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [pastOrders, setPastOrders] = useState([]);
  const [loading, setLoading] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // ✅ Get student info from localStorage
  const studentId = localStorage.getItem("studentId");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const username = user.username || "Student";
  const roomNo = user.roomNo || 0;

  // ✅ Canteen items with fixed prices
  const canteenItems = {
    chowmein: { name: "Chowmein", price: 45, icon: "🍜" },
    maggie: { name: "Maggie", price: 45, icon: "🍲" },
    macroni: { name: "Macroni", price: 45, icon: "🍝" },
    pasta: { name: "Pasta", price: 45, icon: "🍝" },
    biscuit: { name: "Biscuit", price: 10, icon: "🍪" },
    shake: { name: "Shake", price: 45, icon: "🥤" },
    chocolate: { name: "Chocolate", price: 10, icon: "🍫" },
  };

  // ✅ Mess fixed items (available in both lunch & dinner)
  const messFixedItems = [
    { _id: "fixed-thali", name: "Thali", price: 46, icon: "🍱" },
    { _id: "fixed-paneer", name: "Paneer", price: 40, icon: "🧈" },
  ];

  // Fetch menu items for mess (lunch/dinner)
  const fetchMessMenu = async (category) => {
    setLoading("Loading menu...");
    try {
      const res = await axios.get(`${API}/menu?type=mess&category=${category}`);
      // ✅ Combine backend items with fixed mess items
      const backendItems = res.data || [];
      const combinedMenu = [...messFixedItems, ...backendItems];
      setMenu(combinedMenu);
      setLoading("");
    } catch (err) {
      console.error(err);
      setLoading("Error loading menu items");
      // ✅ Show fixed items even if API fails
      setMenu(messFixedItems);
    }
  };

  // ✅ Fetch student past orders using studentId
  const fetchPastOrders = async () => {
    if (!studentId) {
      console.error("Student ID not found");
      return;
    }
    try {
      const res = await axios.get(`${API}/orders/student?studentId=${studentId}`);
      setPastOrders(res.data || []);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchPastOrders();
    }
  }, [studentId]);

  const addToCart = (item, type = null) => {
    // Determine order type based on current menuType or passed type
    const itemType = type || menuType;
    
    setCart((prev) => {
      const existing = prev.find((i) => i.name === item.name);
      if (existing) {
        return prev.map((i) =>
          i.name === item.name ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        return [...prev, { ...item, quantity: 1, orderType: itemType }];
      }
    });
  };

  const removeFromCart = (name) => {
    setCart((prev) => prev.filter((i) => i.name !== name));
  };

  // ✅ Place order with studentId, username, roomNo, and orderType
  const placeOrder = async () => {
    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }

    if (!studentId) {
      alert("❌ Student ID not found. Please login again.");
      return;
    }

    // Determine order type from cart items (all items should have same orderType)
    const orderType = cart[0]?.orderType || "mess";

    try {
      const totalAmount = cart.reduce(
        (sum, i) => sum + i.price * i.quantity,
        0
      );

      const orderPayload = {
        studentId,
        username,
        roomNo,
        items: cart.map(({ name, quantity, price }) => ({ name, quantity, price })), // Remove orderType from items
        totalAmount,
        status: "Pending",
        orderType, // ✅ Send orderType to backend
      };

      const res = await axios.post(`${API}/orders`, orderPayload);
      alert("✅ Order placed successfully!");
      setCart([]);
      fetchPastOrders();
      setActiveTab("bills");
      setSidebarOpen(false);
    } catch (err) {
      console.error("Order error:", err);
      alert("❌ Failed to place order!");
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "menu") {
      setMenuType(null);
      setMenuCategory(null);
      setMenu([]);
    }
    setSidebarOpen(false);
  };

  const handleMenuTypeSelect = (type) => {
    setMenuType(type);
    setMenuCategory(null);
    setMenu([]);
  };

  const handleMessCategorySelect = async (category) => {
    setMenuCategory(category);
    await fetchMessMenu(category);
  };

  const handleCanteenItemSelect = (itemKey) => {
    const item = canteenItems[itemKey];
    addToCart(item, "canteen"); // ✅ Pass "canteen" as orderType
    alert(`✅ ${item.name} added to cart!`);
  };

  const handleBackToMenuTypes = () => {
    setMenuType(null);
    setMenuCategory(null);
    setMenu([]);
  };

  const handleBackToCategories = () => {
    setMenuCategory(null);
    setMenu([]);
  };

  // Helper to get icon for items
  const getItemIcon = (itemName) => {
    const name = itemName.toLowerCase();
    if (name.includes('thali') && !name.includes('paneer')) return '🍱';
    if (name.includes('paneer')) return '🧈';
    if (name.includes('chowmein')) return '🍜';
    if (name.includes('maggie')) return '🍲';
    if (name.includes('macroni') || name.includes('pasta')) return '🍝';
    if (name.includes('biscuit')) return '🍪';
    if (name.includes('shake')) return '🥤';
    if (name.includes('chocolate')) return '🍫';
    if (name.includes('rice')) return '🍚';
    if (name.includes('dal')) return '🍲';
    if (name.includes('roti') || name.includes('chapati')) return '🫓';
    if (name.includes('curry')) return '🍛';
    return '🍽️';
  };

  return (
    <div style={styles.dashboard}>
      {/* Hamburger Menu Button - Mobile Only */}
      <button 
        className="hamburger-mobile"
        style={styles.hamburgerBtn}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle Menu"
      >
        <span style={{...styles.hamburgerLine, ...(sidebarOpen ? styles.hamburgerLineActive : {})}}></span>
        <span style={{...styles.hamburgerLine, ...(sidebarOpen ? styles.hamburgerLineActive : {})}}></span>
        <span style={{...styles.hamburgerLine, ...(sidebarOpen ? styles.hamburgerLineActive : {})}}></span>
      </button>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="overlay-mobile"
          style={styles.overlay}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`sidebar-mobile ${sidebarOpen ? "open" : ""}`} style={{...styles.sidebar, ...(sidebarOpen ? styles.sidebarOpen : {})}}>
        <div style={styles.sidebarHeader}>
          <h2 style={styles.logo}>PUHREV</h2>
          <button 
            className="close-mobile"
            style={styles.closeBtn}
            onClick={() => setSidebarOpen(false)}
          >
            ✕
          </button>
        </div>
        
        <button
          style={{...styles.navBtn, ...(activeTab === "menu" ? styles.navBtnActive : {})}}
          onClick={() => handleTabChange("menu")}
        >
          🍛 Menu
        </button>
        <button
          style={{...styles.navBtn, ...(activeTab === "cart" ? styles.navBtnActive : {})}}
          onClick={() => handleTabChange("cart")}
        >
          🛒 My Cart ({cart.length})
        </button>
        <button
          style={{...styles.navBtn, ...(activeTab === "bills" ? styles.navBtnActive : {})}}
          onClick={() => handleTabChange("bills")}
        >
          📜 My Orders
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content-mobile" style={styles.mainContent}>
        {activeTab === "menu" && (
          <section>
            {!menuType ? (
              <>
                <h1 style={styles.heading}>Choose Your Menu</h1>
                <p style={styles.subtitle}>Select where you want to order from</p>
                <div style={styles.menuTypeGrid}>
                  <div 
                    style={styles.menuTypeCard}
                    onClick={() => handleMenuTypeSelect("mess")}
                  >
                    <div style={styles.menuTypeIcon}>🍽️</div>
                    <h2 style={styles.cardTitle}>Mess</h2>
                    <p style={styles.cardDesc}>Daily meals & thali</p>
                    <span style={styles.cardArrow}>→</span>
                  </div>
                  <div 
                    style={styles.menuTypeCard}
                    onClick={() => handleMenuTypeSelect("canteen")}
                  >
                    <div style={styles.menuTypeIcon}>☕</div>
                    <h2 style={styles.cardTitle}>Canteen</h2>
                    <p style={styles.cardDesc}>Snacks & beverages</p>
                    <span style={styles.cardArrow}>→</span>
                  </div>
                </div>
              </>
            ) : menuType === "mess" && !menuCategory ? (
              <>
                <div style={styles.menuHeader}>
                  <button 
                    style={styles.backBtn}
                    onClick={handleBackToMenuTypes}
                  >
                    ← Back
                  </button>
                  <h1 style={styles.heading}>Mess Menu</h1>
                </div>
                <p style={styles.subtitle}>Choose meal time</p>
                <div style={styles.menuTypeGrid}>
                  <div 
                    style={styles.menuTypeCard}
                    onClick={() => handleMessCategorySelect("lunch")}
                  >
                    <div style={styles.menuTypeIcon}>🌞</div>
                    <h2 style={styles.cardTitle}>Lunch</h2>
                    <p style={styles.cardDesc}>12:00 PM - 3:00 PM</p>
                    <span style={styles.cardArrow}>→</span>
                  </div>
                  <div 
                    style={styles.menuTypeCard}
                    onClick={() => handleMessCategorySelect("dinner")}
                  >
                    <div style={styles.menuTypeIcon}>🌙</div>
                    <h2 style={styles.cardTitle}>Dinner</h2>
                    <p style={styles.cardDesc}>7:00 PM - 10:00 PM</p>
                    <span style={styles.cardArrow}>→</span>
                  </div>
                </div>
              </>
            ) : menuType === "mess" && menuCategory ? (
              <>
                <div style={styles.menuHeader}>
                  <button 
                    style={styles.backBtn}
                    onClick={handleBackToCategories}
                  >
                    ← Back
                  </button>
                  <h1 style={styles.heading}>{menuCategory.charAt(0).toUpperCase() + menuCategory.slice(1)}</h1>
                </div>
                {loading && <p style={styles.loadingText}>{loading}</p>}
                {!loading && menu.length === 0 && (
                  <p style={styles.noItemsText}>No items available at the moment.</p>
                )}
                <div style={styles.menuGrid}>
                  {menu.map((item) => (
                    <div key={item._id} style={styles.menuCard}>
                      <h3 style={styles.menuCardTitle}>{item.name}</h3>
                      <p style={styles.menuCardPrice}>₹{item.price}</p>
                      <button style={styles.addToCartBtn} onClick={() => addToCart(item, "mess")}>Add to Cart</button>
                    </div>
                  ))}
                </div>
              </>
            ) : menuType === "canteen" ? (
              <>
                <div style={styles.menuHeader}>
                  <button 
                    style={styles.backBtn}
                    onClick={handleBackToMenuTypes}
                  >
                    ← Back
                  </button>
                  <h1 style={styles.heading}>Canteen Menu</h1>
                </div>
                <p style={styles.subtitle}>Click to add items to cart</p>
                <div style={styles.canteenGrid}>
                  {Object.keys(canteenItems).map((key) => {
                    const item = canteenItems[key];
                    return (
                      <div 
                        key={key}
                        style={styles.canteenCard}
                        onClick={() => handleCanteenItemSelect(key)}
                      >
                        <div style={styles.canteenIcon}>{item.icon}</div>
                        <h3 style={styles.canteenName}>{item.name}</h3>
                        <p style={styles.canteenPrice}>₹{item.price}</p>
                        <div style={styles.addIndicator}>+</div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : null}
          </section>
        )}

        {activeTab === "cart" && (
          <section>
            <h1 style={styles.heading}>Your Cart</h1>
            {cart.length === 0 ? (
              <p style={styles.emptyText}>Your cart is empty.</p>
            ) : (
              <>
                {cart.map((item, idx) => (
                  <div key={idx} style={styles.cartItem}>
                    <span style={styles.cartItemName}>
                      {item.name} × {item.quantity}
                    </span>
                    <span style={styles.cartItemPrice}>₹{(item.price * item.quantity).toFixed(2)}</span>
                    <button style={styles.removeBtn} onClick={() => removeFromCart(item.name)}>❌</button>
                  </div>
                ))}
                <div style={styles.cartTotal}>
                  Total: ₹
                  {cart
                    .reduce((sum, i) => sum + i.price * i.quantity, 0)
                    .toFixed(2)}
                </div>
                <button style={styles.placeOrderBtn} onClick={placeOrder}>
                  Place Order
                </button>
              </>
            )}
          </section>
        )}

        {activeTab === "bills" && (
          <section>
            <h1 style={styles.heading}>My Past Orders</h1>
            {pastOrders.length === 0 ? (
              <p style={styles.emptyText}>No past orders found.</p>
            ) : (
              <div style={styles.ordersContainer}>
                {pastOrders.map((order) => (
                  <div key={order._id} style={styles.orderCard}>
                    <div style={styles.orderHeader}>
                      <div>
                        <h3 style={styles.orderTitle}>Order #{order._id.slice(-6).toUpperCase()}</h3>
                        <small style={styles.orderDate}>
                          {new Date(order.createdAt).toLocaleString("en-IN", {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </small>
                        <div style={styles.orderTypeTag}>
                          {order.orderType === 'mess' ? '🍽️ Mess' : '☕ Canteen'}
                        </div>
                      </div>
                      <span style={{
                        ...styles.statusBadge,
                        ...(order.status === 'Pending' ? styles.statusPending : 
                            order.status === 'Completed' ? styles.statusCompleted : 
                            styles.statusCancelled)
                      }}>
                        {order.status}
                      </span>
                    </div>
                    
                    <div style={styles.orderItemsGrid} className="order-items-mobile">
                      {order.items.map((item, idx) => (
                        <div key={idx} style={styles.orderItemCard}>
                          <div style={styles.orderItemIcon}>{getItemIcon(item.name)}</div>
                          <div style={styles.orderItemDetails}>
                            <h4 style={styles.orderItemName}>{item.name}</h4>
                            <p style={styles.orderItemQty}>Quantity: {item.quantity}</p>
                          </div>
                          <div style={styles.orderItemPrice}>₹{(item.price * item.quantity).toFixed(2)}</div>
                        </div>
                      ))}
                    </div>
                    
                    <div style={styles.orderFooter}>
                      <div style={styles.orderTotal}>
                        <span style={styles.orderTotalLabel}>Total Amount</span>
                        <span style={styles.orderTotalAmount}>₹{order.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
      <PuBot/>
    </div>
  );
}

const styles = {
  dashboard: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  hamburgerBtn: {
    display: 'none',
    position: 'fixed',
    top: '20px',
    left: '20px',
    zIndex: 1001,
    background: '#6366f1',
    border: 'none',
    borderRadius: '8px',
    width: '40px',
    height: '40px',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '5px',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  },
  hamburgerLine: {
    width: '20px',
    height: '2px',
    backgroundColor: 'white',
    transition: 'all 0.3s',
  },
  hamburgerLineActive: {
    backgroundColor: '#fbbf24',
  },
  overlay: {
    display: 'none',
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 999,
  },
  sidebar: {
    width: '250px',
    backgroundColor: '#1e293b',
    color: 'white',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    transition: 'transform 0.3s',
  },
  sidebarOpen: {
    transform: 'translateX(0)',
  },
  sidebarHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: 0,
  },
  closeBtn: {
    display: 'none',
    background: 'none',
    border: 'none',
    color: 'white',
    fontSize: '24px',
    cursor: 'pointer',
  },
  navBtn: {
    background: 'transparent',
    border: 'none',
    color: 'white',
    padding: '12px',
    textAlign: 'left',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'background 0.2s',
  },
  navBtnActive: {
    backgroundColor: '#334155',
  },
  mainContent: {
    flex: 1,
    padding: '40px',
    overflowY: 'auto',
  },
  heading: {
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '10px',
    color: '#1e293b',
  },
  subtitle: {
    fontSize: '16px',
    color: '#64748b',
    marginBottom: '30px',
  },
  menuTypeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginTop: '20px',
  },
  menuTypeCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '30px',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    position: 'relative',
  },
  menuTypeIcon: {
    fontSize: '48px',
    marginBottom: '15px',
  },
  cardTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '8px',
    color: '#1e293b',
  },
  cardDesc: {
    color: '#64748b',
    fontSize: '14px',
  },
  cardArrow: {
    position: 'absolute',
    right: '20px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '24px',
    color: '#6366f1',
  },
  menuHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '20px',
  },
  backBtn: {
    background: '#e2e8f0',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '500',
  },
  menuGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '20px',
  },
  menuCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  menuCardTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '10px',
  },
  menuCardPrice: {
    fontSize: '20px',
    color: '#6366f1',
    fontWeight: 'bold',
    marginBottom: '15px',
  },
  addToCartBtn: {
    background: '#6366f1',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    width: '100%',
    fontSize: '14px',
  },
  canteenGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '20px',
  },
  canteenCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center',
    cursor: 'pointer',
    position: 'relative',
    transition: 'transform 0.2s',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  canteenIcon: {
    fontSize: '48px',
    marginBottom: '10px',
  },
  canteenName: {
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '5px',
  },
  canteenPrice: {
    color: '#6366f1',
    fontWeight: 'bold',
    fontSize: '18px',
  },
  addIndicator: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#10b981',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
  },
  cartItem: {
    backgroundColor: 'white',
    padding: '15px',
    borderRadius: '8px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  cartItemName: {
    fontSize: '16px',
    fontWeight: '500',
  },
  cartItemPrice: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#6366f1',
  },
  removeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '18px',
  },
  cartTotal: {
    fontSize: '24px',
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: '20px',
    marginBottom: '20px',
    color: '#1e293b',
  },
  placeOrderBtn: {
    background: '#10b981',
    color: 'white',
    border: 'none',
    padding: '15px',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    width: '100%',
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: '16px',
    marginTop: '40px',
  },
  loadingText: {
    textAlign: 'center',
    color: '#6366f1',
    fontSize: '16px',
  },
  noItemsText: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: '16px',
  },
  // New Order Card Styles
  ordersContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    marginTop: '20px',
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    border: '1px solid #e2e8f0',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '2px solid #f1f5f9',
  },
  orderTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1e293b',
    margin: '0 0 8px 0',
  },
  orderDate: {
    fontSize: '13px',
    color: '#64748b',
  },
  orderTypeTag: {
    display: 'inline-block',
    marginTop: '8px',
    padding: '4px 12px',
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
  },
  statusBadge: {
    padding: '6px 16px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  statusPending: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  statusCompleted: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  statusCancelled: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
  },
  orderItemsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },
  orderItemCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    transition: 'all 0.2s',
  },
  orderItemIcon: {
    fontSize: '36px',
    flexShrink: 0,
  },
  orderItemDetails: {
    flex: 1,
    minWidth: 0,
  },
  orderItemName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1e293b',
    margin: '0 0 4px 0',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  orderItemQty: {
    fontSize: '13px',
    color: '#64748b',
    margin: 0,
  },
  orderItemPrice: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#6366f1',
    flexShrink: 0,
  },
  orderFooter: {
    paddingTop: '16px',
    borderTop: '2px solid #f1f5f9',
  },
  orderTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
  },
  orderTotalLabel: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#475569',
  },
  orderTotalAmount: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1e293b',
  },
};

// Add media query CSS
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @media (max-width: 768px) {
    .hamburger-mobile { display: flex !important; }
    .overlay-mobile { display: block !important; }
    .sidebar-mobile {
      position: fixed !important;
      left: 0 !important;
      top: 0 !important;
      height: 100vh !important;
      z-index: 1000 !important;
      transform: translateX(-100%) !important;
    }
    .sidebar-mobile.open { transform: translateX(0) !important; }
    .close-mobile { display: block !important; }
    .main-content-mobile { padding: 80px 20px 20px !important; }
    .order-items-mobile { grid-template-columns: 1fr !important; }
  }
`;
if (!document.head.querySelector('style[data-dashboard-styles]')) {
  styleSheet.setAttribute('data-dashboard-styles', 'true');
  document.head.appendChild(styleSheet);
}