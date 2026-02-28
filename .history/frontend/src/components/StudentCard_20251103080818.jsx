import React from "react";
import "../student.css";

export default function StudentCard({ student, onConfirm }) {
  return (
    <div className="student-card">
      <div className="card-header">
        <p className="student-name">
          <i className="fas fa-user"></i> {student.name}
        </p>
        <p className="student-room">
          <i className="fas fa-door-open"></i> Room {student.room}
        </p>
      </div>

      {/* Order Items Section */}
      <div className="order-items-section">
        <h4><i className="fas fa-utensils"></i> Order Items:</h4>
        {student.items && student.items.length > 0 ? (
          <ul className="items-list">
            {student.items.map((item, idx) => (
              <li key={idx} className="item-detail">
                <span className="item-name">{item.name}</span>
                <span className="item-qty">x{item.quantity}</span>
                <span className="item-price">₹{(item.quantity * item.price).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-items">No items</p>
        )}
      </div>

      <div className="card-footer">
        <p className="student-amount">
          <i className="fas fa-rupee-sign"></i> Total: ₹{student.amount}
        </p>
        <button onClick={onConfirm} className="confirm-btn">
          <i className="fas fa-check"></i> Confirm Order
        </button>
      </div>
    </div>
  );
}