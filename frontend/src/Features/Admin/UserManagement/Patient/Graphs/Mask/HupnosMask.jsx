import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import "./HupnosMask.css";
import Service from "../../../Services";
import FileControl from "../../../../../Common/Shared/Components/FileControl/FileControl";
const getSnoreClinicalData = (avgDb) => {

  if (!avgDb) return null;

  if (avgDb < 55) {
    return {
      frequency: "Higher pitch (>500 Hz)",
      source: "Nasal / anterior",
      characteristics: [
        "Lower intensity",
        "Higher pitch, whistling or fluttering",
        "More continuous, less explosive",
        "Minimal gasping or silence"
      ],
      anatomy: [
        "Nasal valve",
        "Turbinates",
        "Septal deviation",
        "Rhinitis / congestion"
      ],
      backend: "Likely anterior (nasal) airflow turbulence",
      correlates: [
        "Mouth closed during sleep",
        "Improves with decongestants or nasal strips",
        "Normal Mallampati"
      ]
    };
  }

  if (avgDb < 65) {
    return {
      frequency: "Mid-range (200–500 Hz)",
      source: "Soft palate / uvula",
      characteristics: [
        "Mid-range intensity",
        "Fluttering, vibratory, rhythmic",
        "Rumbling quality"
      ],
      anatomy: ["Soft palate", "Uvula", "Velopharynx"],
      backend: "Likely palatal vibration",
      correlates: [
        "Mallampati II–III",
        "Elongated uvula",
        "Mouth breathing",
        "Positional dependency"
      ]
    };
  }

  if (avgDb < 70) {
    return {
      frequency: "Low frequency (<200 Hz)",
      source: "Tongue base / oropharyngeal",
      characteristics: [
        "Louder",
        "Lower pitch, harsh",
        "Irregular amplitude"
      ],
      anatomy: ["Tongue base", "Oropharyngeal airway"],
      backend: "Likely posterior airway involvement",
      correlates: [
        "Mallampati III–IV",
        "Large tongue",
        "Elevated BMI",
        "Daytime sleepiness"
      ]
    };
  }

  return {
    frequency: "High Risk Pattern",
    source: "Hypopharyngeal / Multilevel",
    characteristics: [
      "Very loud",
      "Explosive snorts or choking",
      "Crescendo–decrescendo"
    ],
    anatomy: [
      "Tongue base + lateral walls",
      "Hypopharynx",
      "Multilevel collapse"
    ],
    backend: "Possible multilevel airway vibration",
    correlates: [
      "Witnessed apneas",
      "Severe daytime symptoms",
      "Often PAP responsive"
    ]
  };
};

const HupnosMask = ({ patientId, statDate }) => {

  const [activeTab, setActiveTab] = useState("head");
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [noData, setNoData] = useState(false);
  const [chartTime, setChartTime] = useState([]);
  const [chartValues, setChartValues] = useState([]);
  const [audioUrl, setAudioUrl] = useState(null);
  const [postureColors, setPostureColors] = useState([]);
  const [stats, setStats] = useState({
    snoreLevel: 0,
    bedTime: "-",
    riseTime: "-",
    duration: "00:00:00",
    avgSnoring: 0
  });

  const tabColors = {
    head: "#2492c4",
    audio: "#147845",
    temp: "#7952b5",
    buzz: "#c07212",
    epap: "#d65454",
    level: "#97a32c"
  };

  useEffect(() => {
    if (!patientId) return;
    const dateToUse = statDate || selectedDate;
    fetchGraphData(patientId, dateToUse);
  }, [patientId, statDate, selectedDate]);

  // Calculate duration
  const getDuration = (start, end) => {
    if (!start || !end) return "00:00:00";
    const s = new Date(`2025-12-09 ${start}`);
    const e = new Date(`2025-12-09 ${end}`);
    let diff = (e - s) / 1000;
    if (diff < 0) diff += 24 * 3600;
    const h = Math.floor(diff / 3600).toString().padStart(2, "0");
    const m = Math.floor((diff % 3600) / 60).toString().padStart(2, "0");
    const sec = Math.floor(diff % 60).toString().padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  // Fetch API Data
 const fetchGraphData = async (id, date) => {
  try {
    const reqData = { userId: id, onDate: date };
    const response = await Service.hupnosMaskGraph(reqData);
    const d = response?.data;
    //  No data -> show message and stop processing
    if (!d || !d?.record) {
      setNoData(true);
      setChartTime([]);
      setChartValues([]);
      setFullRecord(null);
      return;
    }

    setNoData(false);

    // Update Top Stats
    const duration = getDuration(d?.bed_time, d?.rise_time);

    setStats({
      snoreLevel: d?.average_snoring || 0,
      bedTime: d?.bed_time || "-",
      riseTime: d?.rise_time || "-",
      duration,
      EPAP_Avg: d?.EPAP_Avg || 0
    });
    if(d?.finalRecordingUrl) await recordingUrl(d?.finalRecordingUrl);
    // recordingUrl(d?.finalRecordingUrl);
    // Update graph
    updateGraph(d, activeTab);
    setFullRecord(d);

  } catch (error) {
    setNoData(true);
  }
};
  const recordingUrl = async (file) => {
      const filePath = await FileControl.previewFile(file);
      if (filePath) setAudioUrl(filePath);
    };
  const [fullRecord, setFullRecord] = useState(null);
  const getPosture = (position) => {
    const angle = Math.floor(position % 360);
    if (angle >= 150 && angle <= 210) {
      return 'back';
    } else if (angle >= 330 || angle <= 30) {
      return 'front';
    } else if (angle > 30 && angle < 150) {
      return 'left';
    } else {
      return 'right'; // 210–330
    }
  };
  const updateGraph = (record, tab) => {
  if (!record) return;

  const fieldMap = {
    head: record?.record?.head_position,
    audio: record?.record?.audio_sound,
    temp: record?.record?.temperature,
    buzz: record?.record?.buzz_count,
    epap: record?.record?.valve_set,
    level: record?.record?.snore_level
  };

  const selected = fieldMap[tab] && Array.isArray(fieldMap[tab]) ? fieldMap[tab] : [];


  const times = selected.map((i) => i.time?.slice(0, 5));
  const values = selected.map((i) => i?.value ?? 0);

  // ONLY for head positions → add posture colors
  let postureColors = [];
  if (tab === "head") {
    postureColors = selected.map((i) => {
      const pos = getPosture(i.value);
      if (pos === "left") return "#f57c00";   // orange
      if (pos === "back") return "#28a745";   // green
      if (pos === "front") return "#0d6efd";  // blue
      return "#dc3545";                       // red (right)
    });
  }

  setChartTime(times);
  setChartValues(values);
  setPostureColors(Array.isArray(postureColors) ? postureColors : []);
};
  useEffect(() => {
    if (fullRecord) updateGraph(fullRecord, activeTab);
  }, [activeTab]);
  // Chart Settings
  const chartOptions = {
  chart: {
      toolbar: { show: false },
      zoom: { enabled: false }
    },
    stroke: {
      curve: "smooth",
      width: 3,
      colors: [tabColors[activeTab]]
    },
    markers: {
  size: 8,
  strokeWidth: 2,

  ...(activeTab === "head" && (postureColors?.length > 0)
    ? {
        fillColors: postureColors,
        strokeColors: postureColors,
        discrete: postureColors.map((color, index) => ({
          seriesIndex: 0,
          dataPointIndex: index,
          fillColor: color,
          strokeColor: color,
          size: 8
        }))
      }
    : {
        fillColors: undefined,
        strokeColors: undefined,
        discrete: []
      }
  )
},


    xaxis: { categories: chartTime },
   yaxis: {
  min:
    activeTab === "temp"
      ? Math.min(...chartValues) - 1
      : activeTab === "buzz"
      ? 0
      : undefined,

  max:
    activeTab === "temp"
      ? Math.max(...chartValues) + 1
      : activeTab === "buzz"
      ? Math.max(...chartValues) + 1
      : undefined,

  title: {
    text:
      activeTab === "audio" || activeTab === "level"
        ? "Decibel (dB)"
        : activeTab === "temp"
        ? "Fahrenheit (°F)"
        : activeTab === "epap"
        ? "cmH₂O"
        : "Value"
  },
  labels: {  formatter: (value) => Number(value).toFixed(1) }
}

  };

  const chartSeries = [
    {
      name: activeTab.toUpperCase(),
      data: chartValues
    }
  ];
const clinical = getSnoreClinicalData(stats.snoreLevel);

  return (
    <div className="web-container">

      {/* HEADER */}
      <div className="spo2-header">
        <h3 className="spo2-title">Hupnos Mask</h3>

        {!statDate && (
          <div className="spo2-date-filter">
            <label>Date:</label>
            <input
              type="date"
              value={selectedDate}
              max={today}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        )}
      </div>
      {noData ? (
        <div className="no-data-box">
          <p>No data available for the selected date.</p>
        </div>
      ) : (
        <>
      {/* TOP SECTION */}
      <div className="top-section-new">

        {/* Circle */}
        <div className="progress-card-new">
          <div
            className="circle-new"
            style={{
              background: `conic-gradient(#d37c26 ${stats.snoreLevel * 3.6}deg, #eed4c0 0deg)`
            }}
          >
            <div className="circle-inner">
              <span>{stats.snoreLevel}</span>
              <p>Snore Level dB</p>
            </div>
          </div>
        </div>
        {/* Stats */}
        <div className="stats-row-new">
          <div className="stat-box-new">
            <h4>Bed Time</h4>
            <p>{stats.bedTime}</p>
          </div>
          <div className="stat-box-new">
            <h4>Rise Time</h4>
            <p>{stats.riseTime}</p>
          </div>
          <div className="stat-box-new">
            <h4>Duration</h4>
            <p>{stats.duration}</p>
          </div>
          <div className="stat-box-new">
            <h4>Avg. EPAP dB</h4>
            <p>{stats.EPAP_Avg}</p>
          </div>
        </div>
      </div>
      {/* AUDIO SECTION */}
        {audioUrl && (
          <div className="snore-recorder mt-3">
            <h2 className="snoreHealthTitle">Mask Recording</h2>
            <div className="audio-player-card">
              <audio controls className="audio-control" src={audioUrl} preload="metadata" />
            </div>
          </div>
        )}
      {/* GRAPH */}
      <div className="graph-card mt-3">
        <h3>
          {activeTab === "head"
            ? "Head Position"
            : activeTab === "audio"
            ? "Audio Sound"
            : activeTab === "temp"
            ? "Temperature"
            : activeTab === "buzz"
            ? "Buzz Count"
            : activeTab === "epap"
            ? "EPAP Level"
            : "Snore Level"}{" "}
          Graph
        </h3>

        <ReactApexChart
          options={chartOptions}
          series={chartSeries}
          type="line"
          height={250}
        />
        {activeTab === "head" && (
          <div className="posture-indicator">
            <div className="indicator-item">
              <span className="dot left-dot"></span> Left
            </div>
            <div className="indicator-item">
              <span className="dot back-dot"></span> Back
            </div>
            <div className="indicator-item">
              <span className="dot front-dot"></span> Front
            </div>
            <div className="indicator-item">
              <span className="dot right-dot"></span> Right
            </div>
          </div>
        )}
      </div>

      {/* TABS */}
      <div className="button-row">
        {["head", "audio", "temp", "buzz", "epap", "level"].map((tab) => (
          <button
            key={tab}
            className={`maskbtn ${activeTab === tab ? "active-btn" : ""}`}
            style={{
              "--bg": tabColors[tab],
              color: tabColors[tab],
              borderColor: tabColors[tab]
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "head"
              ? "Head Position"
              : tab === "audio"
              ? "Audio Sound"
              : tab === "temp"
              ? "Temperature"
              : tab === "buzz"
              ? "Buzz Count"
              : tab === "epap"
              ? "EPAL Level"
              : "Snore Level"}
          </button>
        ))}
      </div>
       <div className="snore-interpretation-card">
                    <h3 className="snore-interpretation-title">
                    Snore Level {stats.snoreLevel} dB
                    </h3>
      <div className="snore-interpretation-summary">
          <div className="ci-block">
            <span className="ci-label">Frequency Band</span>
            <span>{clinical?.frequency}</span>
          </div>
          <div className="ci-block">
            <span className="ci-label">Source</span>
            <span>{clinical?.source}</span>
          </div>
          <div className="ci-block">
            <span className="ci-label">Sound Characteristics</span>
            <ul>
              {clinical?.characteristics.map((c,i)=><li key={i}>{c}</li>)}
            </ul>
          </div>
          <div className="ci-block">
            <span className="ci-label">Likely Anatomy</span>
            <ul>
              {clinical?.anatomy.map((c,i)=><li key={i}>{c}</li>)}
            </ul>
          </div>
          <div className="ci-block">
            <span>{clinical?.backend}</span>
          </div>
          <div className="ci-block">
            <span className="ci-label">Correlates</span>
            <ul>
              {clinical?.correlates.map((c,i)=><li key={i}>{c}</li>)}
            </ul>
          </div>
        </div>
        </div>
      </>
      )}
    </div>
  );
};

export default HupnosMask;
