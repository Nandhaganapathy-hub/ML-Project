import { BarChart3, Trash2, RotateCcw, TrendingUp, Award } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart,
} from "recharts";
import { calculateCGPA, getGPALabel } from "../../utils/calculator.js";
import "./CGPADashboard.css";

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const gpa = payload[0].value;
    const performanceLabel = getGPALabel(gpa);
    return (
      <div className="chart-tooltip">
        <p className="chart-tooltip-label">{label}</p>
        <p className="chart-tooltip-value" style={{ color: performanceLabel.color }}>
          GPA: {gpa.toFixed(2)}
        </p>
        <p className="chart-tooltip-perf">{performanceLabel.text}</p>
      </div>
    );
  }
  return null;
}

export default function CGPADashboard({ semesters, onRemove, onClear }) {
  if (!semesters || semesters.length === 0) {
    return (
      <div className="cgpa-dashboard card animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
        <div className="cgpa-header">
          <h2>
            <BarChart3 size={20} />
            CGPA Dashboard
          </h2>
        </div>
        <div className="cgpa-empty">
          <Award size={48} />
          <p>No semester data yet</p>
          <span>Upload a result and save it to start tracking your CGPA</span>
        </div>
      </div>
    );
  }

  const cgpa = calculateCGPA(semesters);
  const cgpaLabel = getGPALabel(cgpa);

  const chartData = semesters.map((s) => ({
    name: s.semester.replace("Semester ", "Sem "),
    gpa: s.gpa,
  }));

  // Calculate trend
  const lastGPA = semesters[semesters.length - 1].gpa;
  const prevGPA = semesters.length > 1 ? semesters[semesters.length - 2].gpa : lastGPA;
  const trend = lastGPA - prevGPA;

  return (
    <div className="cgpa-dashboard card animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
      <div className="cgpa-header">
        <h2>
          <BarChart3 size={20} />
          CGPA Dashboard
        </h2>
        <button className="btn btn-secondary btn-sm" onClick={onClear} id="clear-history">
          <RotateCcw size={14} /> Clear All
        </button>
      </div>

      {/* CGPA Overview Cards */}
      <div className="cgpa-overview">
        <div className="cgpa-card cgpa-main-card">
          <span className="cgpa-card-label">Cumulative GPA</span>
          <span className="cgpa-card-value" style={{ color: cgpaLabel.color }}>
            {cgpa.toFixed(2)}
          </span>
          <span className="cgpa-card-sublabel" style={{ color: cgpaLabel.color }}>
            {cgpaLabel.text}
          </span>
        </div>
        <div className="cgpa-card">
          <span className="cgpa-card-label">Semesters</span>
          <span className="cgpa-card-value">{semesters.length}</span>
        </div>
        <div className="cgpa-card">
          <span className="cgpa-card-label">Latest GPA</span>
          <span className="cgpa-card-value">{lastGPA.toFixed(2)}</span>
        </div>
        <div className="cgpa-card">
          <span className="cgpa-card-label">Trend</span>
          <span className={`cgpa-card-value trend ${trend >= 0 ? "trend-up" : "trend-down"}`}>
            <TrendingUp size={16} style={{ transform: trend < 0 ? "rotate(180deg)" : "none" }} />
            {trend >= 0 ? "+" : ""}{trend.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="cgpa-chart-container">
        <h3>GPA Progression</h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="gpaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border-color)"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              stroke="var(--text-muted)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[0, 10]}
              stroke="var(--text-muted)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="gpa"
              stroke="#6366f1"
              strokeWidth={3}
              fill="url(#gpaGradient)"
              dot={{ fill: "#6366f1", strokeWidth: 2, r: 5, stroke: "#fff" }}
              activeDot={{ r: 7, stroke: "#6366f1", strokeWidth: 2, fill: "#fff" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Semester History Table */}
      <div className="cgpa-history">
        <h3>Semester History</h3>
        <div className="history-list stagger">
          {semesters.map((s) => {
            const perf = getGPALabel(s.gpa);
            return (
              <div className="history-item" key={s.semester}>
                <div className="history-info">
                  <span className="history-semester">{s.semester}</span>
                  <span className="history-credits">{s.totalCredits} credits</span>
                </div>
                <div className="history-right">
                  <span className="history-gpa" style={{ color: perf.color }}>
                    {s.gpa.toFixed(2)}
                  </span>
                  <button
                    className="btn-icon btn-icon-danger"
                    onClick={() => onRemove(s.semester)}
                    aria-label={`Remove ${s.semester}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
