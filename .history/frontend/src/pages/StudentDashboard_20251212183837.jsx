import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

// --- START: New Chat Component ---

const PuhrevChat = ({ username, roomNo, cart, setActiveTab, setSidebarOpen, onSendOrderRequest }) => {
  const [messages, setMessages] = useState([
    { sender: "bot", text: `Hello ${username}! I'm the PUHREV Bot. I can assist you with placing orders. How can I help?` },
  ]);
  const [input, setInput] = useState("");

  const botReply = (text) => {
    // Simple keyword-based logic for demonstration
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes("menu") || lowerText.includes("order")) {
      return "Sure! Are you looking for the **Mess Menu** (lunch/dinner) or the **Canteen Menu** (snacks)?";
    }
    
    if (lowerText.includes("cart") || lowerText.includes("checkout")) {
      if (cart.length === 0) {
        return "Your cart is empty. Please add items from the menu first!";
      } else {
        const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2);
        return `Your cart has ${cart.length} item(s) with a total of ₹${total}. Would you like to proceed to checkout?`;
      }
    }
    
    if (lowerText.includes("checkout") || lowerText.includes("place order")) {
        if (cart.length === 0) {
            return "Your cart is empty. Cannot place an order.";
        }
        return "Please confirm your order by clicking the 'Place Order' button on the cart tab. I can navigate you there if you say **'Go to Cart'**.";
    }

    if (lowerText.includes("go to menu")) {
        setActiveTab("menu");
        setSidebarOpen(false);
        return "Navigating to the menu now! Let me know if you need anything else.";
    }

    if (lowerText.includes("go to cart")) {
        setActiveTab("cart");
        setSidebarOpen(false);
        return "Navigating to your cart! You can place your order from there.";
    }
    
    if (lowerText.includes("room") || lowerText.includes("my room")) {
        return `Your registered room number is **${roomNo}**.`;
    }
    
    if (lowerText.includes("thank")) {
      return "You're welcome! Happy to assist.";
    }

    return "I'm still learning! Try asking about the 'menu', 'cart', or saying 'Go to Cart'.";
  };

  const handleSend = () => {
    if (input.trim() === "") return;

    const userMessage = { sender: "user", text: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    // Simulate bot response after a delay
    setTimeout(() => {
      const botResponseText = botReply(input.trim());
      const botMessage = { sender: "bot", text: botResponseText };
      setMessages((prev) => [...prev, botMessage]);
    }, 500);
  };
  
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  // Scroll to the bottom of the chat box
  useEffect(() => {
    const chatBox = document.getElementById("chat-box");
    if (chatBox) {
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  }, [messages]);


  return (
    <div style={chatStyles.chatWindow}>
        <div style={chatStyles.chatHeader}>
            <h3 style={{margin: 0}}>💬 PUHREV Bot</h3>
        </div>
        <div id="chat-box" style={chatStyles.chatBox}>
            {messages.map((msg, index) => (
                <div 
                    key={index} 
                    style={{
                        ...chatStyles.message,
                        ...(msg.sender === "user" ? chatStyles.userMessage : chatStyles.botMessage)
                    }}
                >
                    {msg.text.split('\n').map((line, i) => (
                        <p key={i} style={{margin: 0}}>{line}</p>
                    ))}
                </div>
            ))}
        </div>
        <div style={chatStyles.chatInputContainer}>
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask the bot..."
                style={chatStyles.chatInput}
            />
            <button onClick={handleSend} style={chatStyles.sendBtn}>
                Send
            </button>
        </div>
    </div>
  );
};
// --- END: New Chat Component ---

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState("menu");
  const [menuType, setMenuType] = useState(null);
  const [menuCategory, setMenuCategory] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [pastOrders, setPastOrders] = useState([]);
  const [loading, setLoading] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // ⭐ New State for Chatbot
  const [isChatOpen, setIsChatOpen] = useState(false);
  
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
      setIsChatOpen(false); // Close chat on successful order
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
    setIsChatOpen(false); // Close chat when changing tabs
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
  
  // ⭐ New function to toggle chat
  const handleChatToggle = () => {
    setIsChatOpen(prev => !prev);
    setSidebarOpen(false); // Close sidebar when opening chat
  }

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
        {/* ⭐ New Chat Button in Sidebar */}
        <button
          style={{...styles.navBtn, ...(isChatOpen ? styles.navBtnActive : {})}}
          onClick={handleChatToggle}
        >
          💬 PUHREV Bot
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content-mobile" style={styles.mainContent}>
        {/* --- Tab Content (Unchanged) --- */}
        {activeTab === "menu" && (
          <section>
            {/* ... Menu Logic (Mess/Canteen/Categories) ... */}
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
            {/* ... Bills/Past Orders Logic ... */}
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
      
      {/* ⭐ Floating Chat Button */}
      <button 
        style={styles.chatToggleBtn} 
        onClick={handleChatToggle}
        aria-label={isChatOpen ? "Close Chat" : "Open Chat"}
      >
        {isChatOpen ? '✕' : '💬'}
      </button>

      {/* ⭐ Chat Window */}
      {isChatOpen && (
        <div style={chatStyles.chatContainer}>
            <PuhrevChat 
                username={username}
                roomNo={roomNo}
                cart={cart}
                setActiveTab={setActiveTab}
                setSidebarOpen={setSidebarOpen}
                onSendOrderRequest={placeOrder} // Pass the actual order function if needed for complex logic
            />
        </div>
      )}
    </div>
  );
}

// --- START: New Chat Styles ---
const chatStyles = {
    chatContainer: {
        position: 'fixed',
        bottom: '80px', // Above the floating button
        right: '20px',
        zIndex: 1000,
        width: '320px',
        maxWidth: '90vw',
        '@media (max-width: 768px)': {
            right: '20px',
            left: 'auto',
        }
    },
    chatWindow: {
        backgroundColor: '#fff',
        borderRadius: '16px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
        display: 'flex',
        flexDirection: 'column',
        height: '450px',
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
    },
    chatHeader: {
        padding: '12px 16px',
        backgroundColor: '#6366f1',
        color: 'white',
        borderTopLeftRadius: '16px',
        borderTopRightRadius: '16px',
        textAlign: 'center',
    },
    chatBox: {
        flex: 1,
        padding: '15px',
        overflowY: 'auto',
        backgroundColor: '#f9fafb',
    },
    message: {
        maxWidth: '80%',
        padding: '10px 12px',
        borderRadius: '12px',
        marginBottom: '10px',
        lineHeight: '1.4',
        fontSize: '14px',
    },
    userMessage: {
        backgroundColor: '#6366f1',
        color: 'white',
        alignSelf: 'flex-end',
        marginLeft: 'auto',
        borderBottomRightRadius: '2px',
    },
    botMessage: {
        backgroundColor: '#e5e7eb',
        color: '#1f2937',
        alignSelf: 'flex-start',
        marginRight: 'auto',
        borderBottomLeftRadius: '2px',
    },
    chatInputContainer: {
        display: 'flex',
        borderTop: '1px solid #e2e8f0',
        padding: '10px',
        backgroundColor: 'white',
    },
    chatInput: {
        flex: 1,
        padding: '10px',
        borderRadius: '8px',
        border: '1px solid #ccc',
        marginRight: '10px',
        fontSize: '14px',
    },
    sendBtn: {
        backgroundColor: '#10b981',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        padding: '10px 15px',
        cursor: 'pointer',
        fontWeight: 'bold',
        flexShrink: 0,
    }
};
// --- END: New Chat Styles ---


const styles = {
  // ... (Keep existing styles) ...
  // Added the new styles below:
  dashboard: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    position: 'relative', // for floating button
  },
  // ... (Other existing styles) ...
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
  // ⭐ New Style for Floating Chat Button
  chatToggleBtn: {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    backgroundColor: '#6366f1',
    color: 'white',
    border: 'none',
    boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
    fontSize: '24px',
    lineHeight: '60px',
    textAlign: 'center',
    cursor: 'pointer',
    zIndex: 1002,
  },
  // ... (Other existing styles) ...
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

    /* ⭐ Mobile Chat Styles */
    ${chatStyles.chatContainer['@media (max-width: 768px)'] ? `
        ${chatStyles.chatContainer.width ? `div[style*="bottom: 80px"][style*="right: 20px"] { 
            width: ${chatStyles.chatContainer.width} !important; 
            right: ${chatStyles.chatContainer['@media (max-width: 768px)'].right} !important;
            left: ${chatStyles.chatContainer['@media (max-width: 768px)'].left} !important;
        }` : ''}
    ` : ''}
  }
`;
if (!document.head.querySelector('style[data-dashboard-styles]')) {
  styleSheet.setAttribute('data-dashboard-styles', 'true');
  document.head.appendChild(styleSheet);
}