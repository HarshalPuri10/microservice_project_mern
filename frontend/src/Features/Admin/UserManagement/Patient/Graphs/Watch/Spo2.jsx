import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import "./Spo2.css";
import Service from "../../../Services";

const Spo2 = ({ patientId, onDataStatusChange, statDate }) => {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [graphData, setGraphData] = useState([]);
  const [loading, setLoading] = useState(false);
  const normalizeTime = (t) => t?.replace(/\u202F/g, " ").trim();
  const [stats, setStats] = useState({
    frequency: 0,
    breakingTime: "-",
    maxDurationInMin: 0
  });
// When statDate exists → ALWAYS use statDate (SleepReport mode)
useEffect(() => {
  if (!patientId) return;

  if (statDate) {
    setSelectedDate(statDate);
    fetchGraphData(patientId, statDate);  // single call
  } else {
    fetchGraphData(patientId, selectedDate);  // single call
  }
}, [patientId, statDate, selectedDate]);


  const fetchGraphData = async (id, date) => {
    try {
      setLoading(true);
      const reqData = { patientId: id, date };
      const response = await Service.getSpo2GraphData(reqData);

      const spo2Values = response?.data?.spo2Values || [];

      if (spo2Values.length > 0) {
        setGraphData(spo2Values);
        setStats({
          frequency: response?.data?.frequency || 0,
          breakingTime: response?.data?.breakingTime || "5 min",
          maxDurationInMin: response?.data?.maxDurationInMin || 0
        });
        onDataStatusChange?.(true);
      } else {
        setGraphData([]);
        onDataStatusChange?.(false);
        setStats({
          frequency: 0,
          breakingTime: "-",
          maxDurationInMin: 0
        });
      }
    } catch (error) {
      setGraphData([]);
      onDataStatusChange?.(false);
      setStats({
        frequency: 0,
        breakingTime: "-",
        maxDurationInMin: 0
      });
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  //  Process chart data dynamically
  // -----------------------------
  const getProcessedChartData = () => {
    if (!graphData.length) return { categories: [], values: [] };
    const categories = graphData.map((item) =>
      normalizeTime(item.time).toLowerCase()
    );
    const values = graphData.map((item) => Number(item.value));
    return { categories, values };
  };
  const { categories, values } = getProcessedChartData();
  const hasData = categories.length > 0 && values.some((v) => v !== null);
  // -----------------------------
  //  Chart options
  // -----------------------------
  const chartOptions = {
    chart: {
      type: "line",
      toolbar: { show: false },
      zoom: { enabled: false },
      background: "transparent",
      animations: { enabled: true, easing: "easeinout", speed: 500 }
    },
    grid: { borderColor: "#e0e0e0", strokeDashArray: 3 },
    xaxis: {
      categories,
      labels: { style: { colors: "#6b6b6b", fontSize: "12px" } },
      title: { text: "Time", style: { fontSize: "12px", color: "#888" } }
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 5,
      labels: {
        style: { colors: "#6b6b6b", fontSize: "12px" },
        formatter: (val) => `${val}`
      },
      title: { text: "SpO₂ Level", style: { fontSize: "12px", color: "#888" } }
    },
    tooltip: {
      theme: "light",
      y: { formatter: (val) => (val !== null ? `${val}` : "No Data") }
    },
    stroke: { curve: "smooth", width: 2, colors: ["#6f42c1"] },
    markers: {
      size: 6,
      colors: undefined,
      strokeColors: "#6f42c1",
      hover: { size: 8 }
    }
  };

  // 🟡🟢 Colored data points
  const chartSeries = [
    {
      name: "SpO₂",
      data: graphData.map((d) => ({
        x: normalizeTime(d.time),  //  FIXED: no unicode space
        y: Number(d.value),
        fillColor: d.is_abnormal ? "#FFD700" : "#00C853"
      }))
    }
  ];

return (
  <div className="spo2-container light">
    <div className="spo2-header">
      <div>
        <h3 className="spo2-title">Breathing Abnormal Pauses</h3>
      </div>

      {!statDate && (
        <div className="spo2-date-filter">
          <label htmlFor="dateFilter">Date:</label>
          <input
            id="dateFilter"
            type="date"
            value={selectedDate}
            max={today}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      )}
    </div>

    {loading ? (
      <div className="no-data">Loading...</div>
    ) : hasData ? (
      <>
        <div className="spo2-graph">
          <ReactApexChart
            options={chartOptions}
            series={chartSeries}
            type="line"
            height={250}
          />
        </div>

        <div className="graph-stats">
          <div>
          <h4>
              Frequency <i className="bi bi-info-circle-fill tooltip-label" data-tooltip="Number of abnormal breathing pauses per hour"></i>
            </h4>
            <p>{stats.frequency || 0} times/h</p>
          </div>
          <div>
            <h4>
              Max Duration  <i className="bi bi-info-circle-fill tooltip-label" data-tooltip="Maximum duration of an abnormal breathing pause (in minutes)"></i>
            </h4>
            <p>{stats.maxDurationInMin || 0} min</p>
          </div>


          <div className="legend-indicator">
            <div className="legend-item">
              <span className="legend-dot abnormal"></span>
              <span>Abnormal</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot normal"></span>
              <span>Normal</span>
            </div>
          </div>
        </div>
      </>
    ) : (
      //  NORMAL BEHAVIOR only when statDate not passed
     <div className="no-data">No data available for this date.</div>
    )}
  </div>
);
};
export default Spo2;
