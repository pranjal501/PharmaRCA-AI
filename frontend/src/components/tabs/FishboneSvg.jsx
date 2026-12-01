import React from "react";

export const FISHBONE_BRANCHES = [
  { key: "Man", label: "Man / Personnel", side: "top", spineX: 250, headX: 145, yTip: 52 },
  { key: "Machine", label: "Machine / Equipment", side: "top", spineX: 490, headX: 385, yTip: 52 },
  { key: "Material", label: "Material / Solvents & Reagents", side: "top", spineX: 730, headX: 625, yTip: 52 },
  { key: "Method", label: "Method / SOP & BMR", side: "bottom", spineX: 250, headX: 145, yTip: 428 },
  { key: "Measurement", label: "Measurement / QC Lab", side: "bottom", spineX: 490, headX: 385, yTip: 428 },
  { key: "Environment", label: "Environment / Cleanroom", side: "bottom", spineX: 730, headX: 625, yTip: 428 },
];

const truncate = (str, maxLen = 28) => {
  if (!str) return "";
  return str.length > maxLen ? `${str.slice(0, maxLen - 1)}…` : str;
};

export default function FishboneSvg({
  fishbone,
  selectedCategory,
  onSelectCategory,
  deviationId,
  oosResult,
}) {
  const spineY = 240;

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
      <svg
        viewBox="0 0 1000 480"
        className="h-auto w-full min-w-[740px] select-none"
        role="img"
        aria-label="6M Ishikawa Fishbone Diagram"
      >
        <defs>
          <marker
            id="spine-arrow"
            markerWidth="10"
            markerHeight="10"
            refX="8"
            refY="5"
            orient="auto"
          >
            <path d="M0,1 L9,5 L0,9 Z" fill="#0F172A" />
          </marker>
        </defs>

        {/* Tail Fin */}
        <polygon
          points="20,205 64,240 20,275 34,240"
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />

        {/* Central Spine */}
        <line
          x1="48"
          y1={spineY}
          x2="788"
          y2={spineY}
          stroke="#0F172A"
          strokeWidth="3"
          markerEnd="url(#spine-arrow)"
        />

        {/* Deviation Effect Head */}
        <g>
          <rect
            x="795"
            y="188"
            width="190"
            height="104"
            rx="10"
            fill="#0F172A"
            stroke="#2563EB"
            strokeWidth="2"
          />
          <text
            x="890"
            y="214"
            textAnchor="middle"
            fill="#93C5FD"
            fontSize="10"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            {deviationId || "DEVIATION EFFECT"}
          </text>
          <text
            x="890"
            y="236"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11.5"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            {truncate(oosResult || "Quality Deviation / OOS", 24)}
          </text>
          <text
            x="890"
            y="256"
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize="10"
            fontFamily="Inter, sans-serif"
          >
            {oosResult && oosResult.length > 24 ? truncate(oosResult.slice(24), 26) : "ICH Q7 Investigation"}
          </text>
          <text
            x="890"
            y="277"
            textAnchor="middle"
            fill="#38BDF8"
            fontSize="9.5"
            fontFamily="Inter, sans-serif"
          >
            Click any 6M bone to filter
          </text>
        </g>

        {/* 6M Branches */}
        {FISHBONE_BRANCHES.map((branch) => {
          const isSelected = selectedCategory === branch.key;
          const factors = fishbone?.[branch.key] || [];
          const visibleFactors = factors.slice(0, 3);
          const strokeColor = isSelected ? "#2563EB" : "#64748B";
          const headerFill = isSelected ? "#2563EB" : "#FFFFFF";
          const headerText = isSelected ? "#FFFFFF" : "#0F172A";
          const headerBorder = isSelected ? "#1D4ED8" : "#CBD5E1";

          const boxY = branch.side === "top" ? 16 : 434;

          return (
            <g
              key={branch.key}
              className="cursor-pointer"
              onClick={() =>
                onSelectCategory(isSelected ? null : branch.key)
              }
            >
              {/* Angled Bone */}
              <line
                x1={branch.headX}
                y1={branch.yTip}
                x2={branch.spineX}
                y2={spineY}
                stroke={strokeColor}
                strokeWidth={isSelected ? "2.8" : "2"}
              />

              {/* Category Header Box */}
              <rect
                x={branch.headX - 88}
                y={boxY}
                width="176"
                height="30"
                rx="6"
                fill={headerFill}
                stroke={headerBorder}
                strokeWidth="1.5"
              />
              <text
                x={branch.headX - 6}
                y={boxY + 19}
                textAnchor="middle"
                fill={headerText}
                fontSize="10.5"
                fontWeight="600"
                fontFamily="Inter, sans-serif"
              >
                {truncate(branch.label, 22)}
              </text>
              <circle
                cx={branch.headX + 72}
                cy={boxY + 15}
                r="9"
                fill={isSelected ? "#1E40AF" : "#E2E8F0"}
              />
              <text
                x={branch.headX + 72}
                y={boxY + 18.5}
                textAnchor="middle"
                fill={isSelected ? "#FFFFFF" : "#334155"}
                fontSize="9.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {factors.length}
              </text>

              {/* Dynamic Sub-branch Factor Nodes */}
              {visibleFactors.map((factor, idx) => {
                const t = 0.25 + idx * 0.25;
                const bx = branch.headX + (branch.spineX - branch.headX) * t;
                const by = branch.yTip + (spineY - branch.yTip) * t;
                const twigX = bx - 52;
                return (
                  <g key={factor.id}>
                    <line
                      x1={twigX}
                      y1={by}
                      x2={bx}
                      y2={by}
                      stroke={isSelected ? "#3B82F6" : "#94A3B8"}
                      strokeWidth="1.3"
                    />
                    <circle
                      cx={bx}
                      cy={by}
                      r="3"
                      fill={isSelected ? "#2563EB" : "#475569"}
                    />
                    <rect
                      x={twigX - 108}
                      y={by - 11}
                      width="106"
                      height="22"
                      rx="4"
                      fill="#FFFFFF"
                      stroke={isSelected ? "#93C5FD" : "#E2E8F0"}
                      strokeWidth="1"
                    />
                    <text
                      x={twigX - 55}
                      y={by + 3.5}
                      textAnchor="middle"
                      fill="#1E293B"
                      fontSize="9"
                      fontWeight="500"
                      fontFamily="Inter, sans-serif"
                    >
                      {truncate(factor.description, 19)}
                    </text>
                  </g>
                );
              })}

              {factors.length === 0 && (
                <text
                  x={branch.headX - 18}
                  y={branch.side === "top" ? 130 : 350}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="9.5"
                  fontStyle="italic"
                  fontFamily="Inter, sans-serif"
                >
                  No factors yet
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
