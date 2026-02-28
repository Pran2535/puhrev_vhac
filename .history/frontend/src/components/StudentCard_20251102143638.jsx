import React from "react";
// import "./student.css"

export default function StudentCard({ student, onConfirm }) {
  return (
    <div className="student-card border rounded-lg p-4 bg-white shadow hover:shadow-lg transition">
      <p className="font-semibold text-lg">{student.name}</p>
      <p className="text-sm text-slate-600 mt-1"><i className="fas fa-door-open"></i> Room: {student.room}</p>
      <p className="text-sm text-slate-600"><i className="fas fa-rupee-sign"></i> {student.amount}</p>
      <button onClick={onConfirm} className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded inline-flex items-center gap-2">
        <i className="fas fa-check"></i> Confirm Order
      </button>
    </div>
  );
}

