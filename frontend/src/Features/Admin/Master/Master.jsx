import React, { useState } from "react";
import Subcategory from "./SubCategory/SubCategory";
import "./Master.css";
import Category from "./Category/Category";

const Master = () => {
  const [selectedTab, setSelectedTab] = useState("category");

  const renderComponent = () => {
    switch (selectedTab) {
      case "category":
        return <Category />;
      case "subcategory":
        return <Subcategory />;
      default:
        return null;
    }
  };

  const tabs = [
    { id: "category", label: "Audio Category" },
    { id: "subcategory", label: "Audio Sub-Category" }
  ];

  return (
    <div className="master-tabs-container">
      <div className="tabs-list">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-button ${selectedTab === tab.id ? "active" : ""}`}
            onClick={() => setSelectedTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="tab-content">{renderComponent()}</div>
    </div>
  );
};

export default Master;
