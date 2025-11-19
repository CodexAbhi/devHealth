import React from "react";
import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <ul className="sidebar-links">
        <Link to="/">
          <li>
            <i className="fa-solid fa-house-chimney"></i>
            <span className="fw-bold">Dashboard</span>
          </li>
        </Link>
        <a href="http://127.0.0.1:5000/">
          <li>
            <i className="fa-solid fa-child"></i>
            <span>Back care</span>
          </li>
        </a>
        <Link to="/eyecare">
          <li>
            <i className="fa-solid fa-eye"></i>
            <span>Eye Care</span>
          </li>
        </Link>
        <Link to="/earcare">
          <li>
            <i className="fa-solid fa-ear-listen"></i>
            <span>Ear Care</span>
          </li>
        </Link>
        <Link to="/howtouse">
          <li>
            <i className="fa-solid fa-circle-question"></i>
            <span>How to use</span>
          </li>
        </Link>
      </ul>
    </aside>
  );
};

export default Sidebar;
