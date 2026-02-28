import React from "react";
import "../student.css";

export default function StudentCard({ student, onConfirm }) {
  return (
    <div className="student-card">
      <p className="student-name">{student.name}</p>
      <p className="student-room">
        <i className="fas fa-door-open"></i> Room: {student.room}
      </p>
      <p className="student-amount">
        <i className="fas fa-rupee-sign"></i> {student.amount}
      </p>
      <button onClick={onConfirm} className="confirm-btn">
        <i className="fas fa-check"></i> Confirm Order
      </button>
    </div>
  );
}
