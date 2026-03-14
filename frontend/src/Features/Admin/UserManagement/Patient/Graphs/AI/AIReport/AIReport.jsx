import React, { useState, useEffect } from "react";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot
} from "recharts";

import "./AIReport.css";
import Service from "../../../../Services";
import FileControl from "../../../../../../Common/Shared/Components/FileControl/FileControl";

// Stage levels for REM graph
const stageLevel = {
  Awake: 3,
  "Light Sleep": 2,
  "REM Sleep": 1,
  "Deep Sleep": 0
};

const endTimeToSeconds = (endStr) => {
  if (!endStr) return 0;
  const [mm, ss] = endStr.split(":");
  return parseFloat(mm) * 60 + parseFloat(ss);
};

const parseClockToDate = (dateStr, clockStr) => {
  const [time, meridiem] = clockStr.split(" ");
  const [hhStr, mmStr] = time.split(":");
  let hh = parseInt(hhStr, 10);
  const mm = parseInt(mmStr, 10);

  if (meridiem?.toUpperCase() === "AM") {
    if (hh === 12) hh = 0;
  } else {
    if (hh !== 12) hh += 12;
  }

  return new Date(
    `${dateStr}T${hh.toString().padStart(2, "0")}:${mm
      .toString()
      .padStart(2, "0")}:00`
  );
};

const SnoreHealthCustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0]?.payload;
    return (
      <div className="rem-tooltip">
        <div>
          <strong>{d?.db}</strong> dB : <strong>{d?.label}</strong>
            <div>
          <strong>{d?.timeBlock}</strong>
        </div>
        </div>
      </div>
    );
  }
  return null;
};
const REMCustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rem-tooltip">
        <div>
          <strong>Stage:</strong> {data.stage}
        </div>
      </div>
    );
  }
  return null;
};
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
const downSample = (data, max = 1500) => {
  if (!data || data.length <= max) return data;
  const step = Math.ceil(data.length / max);
  const result = [];
  for (let i = 0; i < data.length; i += step) {
    result.push(data[i]);
  }
  return result;
};


const AIReport = ({ patientId, statDate }) => {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [audioUrl, setAudioUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mergedStages, setMergedStages] = useState([]);
  const [xTicks, setXTicks] = useState([]);
  const [tickLabels, setTickLabels] = useState([]);
  const [totalAwake, setTotalAwake] = useState(0);
  const [fullSnoreData, setFullSnoreData] = useState([]);
  const [visibleSnoreData, setVisibleSnoreData] = useState([]);

  // const [snoreGraphData, setSnoreGraphData] = useState([]);
  const [snoreStats, setSnoreStats] = useState(null);

  const CustomTick = ({ x, y, payload}) => {
    const sec = payload.value;
    const rounded = Math.round(sec);
    const idx = xTicks.findIndex((t) => Math.abs(t - rounded) <= 1);
    const lbl = idx !== -1 ? tickLabels[idx] : "";
    return (
      <text
        x={x}
        y={y + 10}
        textAnchor="middle"
        fill="#2c3e50"
        fontSize={12}
      >
        {lbl}
      </text>
    );
  };

  /* ---------------- REM Graph Logic ---------------- */
  useEffect(() => {
    if (!patientId) return;
    // SleepReport mode (statDate exists)
    if (statDate) {
      if (selectedDate !== statDate) {
        setSelectedDate(statDate);
      }
      fetchREMGraphAPI(patientId, statDate);   // ONLY 1 CALL
    }
    // Normal mode
    else {
      fetchREMGraphAPI(patientId, selectedDate);  // ONLY 1 CALL
    }
  }, [patientId, statDate, selectedDate]);
  const fetchREMGraphAPI = async (id, date) => {
    setLoading(true);
    try {
      const reqData = { patientId: id, date };
      const resp = await Service.sleepStageGraph(reqData);

      const payload = resp?.data;
      const snoreRecoding = payload?.snoreRecording;

      if (snoreRecoding) {
        await recordingUrl(snoreRecoding);
      }

      const graphDataArray = payload?.graph_data || [];

      if (!graphDataArray.length) {
        setMergedStages([]);
        setXTicks([]);
        setTickLabels([]);
        setTotalAwake(0);
        setLoading(false);
        return;
      }

      const labels = graphDataArray.map((obj) => Object.keys(obj)[0]);
      const labelDates = labels.map((lbl) => parseClockToDate(date, lbl));
      const globalStart = labelDates[0].getTime();

      const tmpMerged = [];

      for (let i = 0; i < graphDataArray.length; i++) {
        const obj = graphDataArray[i];
        const label = Object.keys(obj)[0];
        const entries = obj[label] || [];
        const recordDate = labelDates[i];
        const recordOffsetSec = (recordDate.getTime() - globalStart) / 1000;

        let prevEndSec = 0;

        for (let j = 0; j < entries.length; j++) {
          const e = entries[j];

          const endSecLocal = endTimeToSeconds(e.end);
          const startSecLocal = prevEndSec;
          prevEndSec = endSecLocal;

          tmpMerged.push({
            stage: e.stage,
            start_sec: recordOffsetSec + startSecLocal,
            end_sec: recordOffsetSec + endSecLocal,
            label
          });
        }
      }

      tmpMerged.sort((a, b) => a.start_sec - b.start_sec);

      const points = tmpMerged.map((s) => [
        { time: s.start_sec, level: stageLevel[s.stage], stage: s.stage },
        { time: s.end_sec, level: stageLevel[s.stage], stage: s.stage }
      ]);

      const flattened = points.flat();

      const ticks = Array.from(
        new Set(
          labelDates.map((d) =>
            Math.round((d.getTime() - globalStart) / 1000)
          )
        )
      );

      setMergedStages(downSample(flattened));
      setXTicks(ticks);
      setTickLabels(labels);
      setTotalAwake(
        tmpMerged.filter((s) => String(s.stage).toLowerCase() === "awake").length
      );
    } catch (err) {
      setMergedStages([]);
      setXTicks([]);
      setTickLabels([]);
      setTotalAwake(0);
    } finally {
      setLoading(false);
    }
  };

  const recordingUrl = async (file) => {
    const filePath = await FileControl.previewFile(file);
    if (filePath) setAudioUrl(filePath);
  };

  /* ---------------- SNORE Graph Logic ---------------- */
  useEffect(() => {
    if (!patientId) return;
    // If coming from SleepReport → always use statDate
    if (statDate) {
        if (selectedDate !== statDate) {
          setSelectedDate(statDate);
        }
      fetchSnoreHealthGraphAPI(patientId, statDate);// ONLY ONE CALL
    }
    // Standalone → use selected date normally
    else {
      fetchSnoreHealthGraphAPI(patientId, selectedDate);  // ONLY ONE CALL
    }
  }, [patientId, statDate, selectedDate]);

  const fetchSnoreHealthGraphAPI = async (id, date) => {
    try {
      const reqData = { patientId: id, date };
      const resp = await Service.snoreHealthGraph(reqData);
      const snoreBlocks = resp?.data?.snoreHealth || [];

      let combined = [];
      let globalOffset = 0;

      snoreBlocks.forEach((block) => {
        const timeKey = Object.keys(block)[0];
        const entries = block[timeKey];

        entries.forEach((e) => {
          combined.push({
            time: globalOffset + e.time_sec,
            db: e.db,
            timeBlock: timeKey,
            label: e.label
          });
        });

        globalOffset += entries[entries.length - 1]?.time_sec + 1;
      });
      setFullSnoreData(combined);

      // initial visible window
      setVisibleSnoreData(combined.slice(0, 600));


      setSnoreStats(resp?.data?.final_snore_stats || null);
    } catch (err) {
      // setSnoreGraphData([]);
      setSnoreStats(null);
    }
  };

const clinical = getSnoreClinicalData(snoreStats?.average_snore_db);
const snoringPoints = React.useMemo(
  () => visibleSnoreData.filter(d => d.label === "Snoring"),
  [visibleSnoreData]
);
const maxSnorePoints = React.useMemo(
  () => visibleSnoreData.filter(d => d.db === snoreStats?.maximum_snore_db),
  [visibleSnoreData, snoreStats]
);
const timeBlockMap = React.useMemo(() => {
  const map = {};
  visibleSnoreData.forEach(d => {
    map[Math.round(d.time)] = d.timeBlock;
  });
  return map;
}, [visibleSnoreData]);


const WINDOW_SIZE = 600;

const handleScroll = (e) => {
  const scrollLeft = e.target.scrollLeft;
  const maxScroll = e.target.scrollWidth - e.target.clientWidth;

  const ratio = scrollLeft / maxScroll;

  const startIndex = Math.floor(
    (fullSnoreData.length - WINDOW_SIZE) * ratio
  );

  const endIndex = startIndex + WINDOW_SIZE;

  setVisibleSnoreData(
    fullSnoreData.slice(startIndex, endIndex)
  );
};

  /* ---------------- RENDER START ---------------- */

  return (
    <div className="ai-report-wrapper">
      {/* AUDIO SECTION */}
      <div className="snore-recorder">
       {!(statDate) && (
          <>
            <h2 className="snoreHealthTitle">Sleep Recording</h2>
            <div className="audio-player-card">
              <audio controls className="audio-control">
                <source src={audioUrl} type="audio/mpeg" />
              </audio>
            </div>
          </>
        )}
      </div>

      {/* DATE FILTER */}
      <div className="aiReport-header">
        {!statDate && (
          <div className="aiReport-date-filter">
            <label>Date:</label>

            <input
              type="date"
              value={selectedDate}
              max={today}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        )}
        {!(statDate) && (
          <div style={{ marginLeft: 16 }}>
            <strong>Total Awake:</strong> {totalAwake}
          </div>
        )}
      </div>

      {/* REM GRAPH — CONDITIONAL HIDE */}
        <div className="snoreHealthWrapper">
          <h2 className="snoreHealthTitle">REM Analysis</h2>

          {loading ? (
            <div style={{ padding: 40, textAlign: "center" }}>Loading...</div>
          ) : mergedStages.length === 0 ? (
              <div style={{ padding: 40, textAlign: "center" }}>
                No data for selected date
              </div>
          ) : (
            <div className="snoreCard">
              <div style={{ width: "100%", overflowX: "auto" }}>
                <div
                  style={{
                    width: Math.min(mergedStages.length * 8, 12000) + "px",
                    minWidth: "700px"
                  }}
                >
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={mergedStages}>
                      <defs>
                        <linearGradient
                          id="lightGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#8ab6ff"
                            stopOpacity={0.9}
                          />
                          <stop
                            offset="50%"
                            stopColor="#b088ff"
                            stopOpacity={0.7}
                          />
                          <stop
                            offset="100%"
                            stopColor="#ffb3f5"
                            stopOpacity={0.4}
                          />
                        </linearGradient>
                      </defs>

                      <Area
                        type="monotone"
                        dataKey="level"
                        stroke="#9286a8"
                        strokeWidth={2}
                        fill="url(#lightGrad)"
                        isAnimationActive={false}
                        dot={false}
                      />

                      <XAxis
                        dataKey="time"
                        ticks={xTicks}
                        allowDecimals={false}
                        interval="preserveStartEnd"
                        tick={<CustomTick />}
                      />

                      <YAxis
                        domain={[0, 3]}
                        ticks={[0, 1, 2, 3]}
                        stroke="#2c3e50"
                        tick={{ fill: "#2c3e50" }}
                        tickFormatter={(val) =>
                          ["Deep", "REM", "Light", "Awake"][val]
                        }
                      />

                      <Tooltip content={<REMCustomTooltip />} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      {/* SNORE GRAPH — CONDITIONAL HIDE */}
        <div className="snoreHealthWrapper">
          <h2 className="snoreHealthTitle">Snore & Health</h2>

          {loading ? (
            <div style={{ padding: 40, textAlign: "center" }}>Loading...</div>
          ) :  fullSnoreData.length === 0 ? (
              <div style={{ padding: 40, textAlign: "center" }}>
                No data for selected date
              </div>
            ) : (
            <div className="snoreCard">
              <div style={{ width: "100%", overflowX: "auto" }} onScroll={handleScroll}>
                <div
                  style={{
                    width: Math.min(fullSnoreData.length * 3, 12000) + "px",
                    minWidth: "700px"
                  }}
                >
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={visibleSnoreData}>
                      <defs>
                        <linearGradient
                          id="snoreFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#c8a5ff"
                            stopOpacity={0.9}
                          />
                          <stop
                            offset="70%"
                            stopColor="#f04d10"
                            stopOpacity={0.6}
                          />
                          <stop
                            offset="100%"
                            stopColor="#e9e1ff"
                            stopOpacity={0.5}
                          />
                        </linearGradient>

                        <linearGradient
                          id="snoreStroke"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#ff2222" />
                          <stop offset="100%" stopColor="#ff8c00" />
                        </linearGradient>
                      </defs>

                      <Area
                        type="linear"
                        dataKey="db"
                        stroke="url(#snoreStroke)"
                        strokeWidth={2}
                        fill="url(#snoreFill)"
                        activeDot={{
                          r: 4,
                          stroke: "#ff9800",
                          fill: "#ff2222"
                        }}
                        dot={false}
                      />

                    {/* 🔴 Snoring points */}
                    {snoringPoints
                      .map((d, idx) => (
                        <ReferenceDot
                          key={`snore-${idx}`}
                          x={d.time}
                          y={d.db}
                          r={5}
                          fill="#ff3b30"
                          stroke="#fff"
                          strokeWidth={2}
                        />
                      ))}

                    {/* 🔵 Max Snore point */}
                    {maxSnorePoints
                      .map((d, idx) => (
                        <ReferenceDot
                          key={`max-${idx}`}
                          x={d.time}
                          y={d.db}
                          r={6}
                          fill="#007BFF"
                          stroke="#fff"
                          strokeWidth={2}
                        />
                      ))}
                      <YAxis
                        domain={[0, 120]}
                        ticks={[0, 40, 80, 120]}
                        tick={{ fill: "#6d6d6d" }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <XAxis
                        dataKey="time"
                        type="number"
                        tick={{ fill: "#4d4d4d", fontSize: 12 }}
                        domain={["dataMin", "dataMax"]}
                        // tickFormatter={(t) => {
                        //   const block = snoreGraphData.find(
                        //     (d) => d.time >= t - 0.5 && d.time <= t + 0.5
                        //   );
                        //   return block ? block.timeBlock : "";
                        // }}
                        tickFormatter={(t) => timeBlockMap[Math.round(t)] || ""}
                      />

                      <Tooltip content={<SnoreHealthCustomTooltip />} />
                      <CartesianGrid
                        strokeDasharray="4 4"
                        stroke="#eee"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="snore-legend">
                <div className="legend-item">
                  <span className="legend-dot red"></span>
                  <span>Snoring</span>
                </div>

                <div className="legend-item">
                  <span className="legend-dot blue"></span>
                  <span>Max Snore</span>
                </div>
              </div>

              {/* SNORE METRICS */}
              <div className="snoreMetrics">
                <div>
                  <div className="metricValue">
                    {snoreStats
                      ? snoreStats?.avg_snoring_time_hms
                      : "00:00:00"}
                  </div>
                  <div className="metricLabel">
                    Snore Time
                    <i
                      className="bi bi-info-circle-fill tooltip-label"
                      data-tooltip="Snore Time is calculated by adding the duration of every timeline segment where the label is ‘Snoring’. This gives the total snoring duration for the night."
                    ></i>
                  </div>
                </div>

                <div>
                  <div className="metricValue">
                    {snoreStats
                      ? snoreStats?.average_snore_db.toFixed(1) + " dB"
                      : "--"}
                  </div>
                  <div className="metricLabel">
                    Avg. Snore
                     <i className="bi bi-info-circle-fill tooltip-label"
                      data-tooltip="Avg. Snore is calculated by averaging the mean snore dB level from all snore analysis segments throughout the night.">
                    </i>
                  </div>

                </div>

                <div>
                  <div className="metricValue">
                    {snoreStats
                      ? snoreStats?.maximum_snore_db + " dB"
                      : "--"}
                  </div>
                  <div className="metricLabel">
                    Max. Snore
                    <i className="bi bi-info-circle-fill tooltip-label"
                    data-tooltip="Max. Snore shows the highest snoring dB level detected during the entire sleep analysis."
                    ></i>
                  </div>
                </div>

                <div>
                  <div className="metricValue">
                    {snoreStats ? snoreStats?.snore_events : "0"}
                  </div>
                  <div className="metricLabel">
                    Total Snore Event
                    <i className="bi bi-info-circle-fill tooltip-label tooltip-right"
                    data-tooltip="Total Snore Events represent the number of individual snoring episodes detected during sleep.">
                    </i>
                  </div>
                </div>
              </div>
              {/*  SNORE CLINICAL INTERPRETATION (NEW SECTION) */}
                {snoreStats?.snore_level && (
                  <div className="snore-interpretation-card">
                    <h3 className="snore-interpretation-title">
                    Avg. Snore -  {snoreStats
                      ? snoreStats?.average_snore_db.toFixed(1) + " dB"
                      : "--"}
                    </h3>
                    {/* <div className="snore-interpretation-row">
                      <strong>Level:</strong> {snoreStats.snore_level}
                    </div> */}

                    {/* <div className="snore-interpretation-row">
                      <strong>Anatomical Source:</strong> {snoreStats.anatomical_source}
                    </div> */}

                    {/* <div className="snore-interpretation-row">
                      <strong>Likely Causes:</strong>
                      <ul className="snore-cause-list">
                        {snoreStats.likely_causes?.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div> */}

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
                )}
            </div>
          )}
        </div>
    </div>
  );
};

export default AIReport;
