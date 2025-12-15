import React, { useState, useEffect } from "react";

export const TagAnalysisPage = ({ onNavigateToDetail }) => {
  const [heatmapData, setHeatmapData] = useState(null);
  const [gridEnterprises, setGridEnterprises] = useState({});
  const [gridSize, setGridSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);

  // 加载数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/marketing/tag");
        const json = await res.json();
        const heatmap = json.heatmap || {};
        setHeatmapData(heatmap.heatmapData || []);
        setGridEnterprises(heatmap.gridEnterprises || {});
        setGridSize(heatmap.gridSize || 20);
      } catch (e) {
        console.error("加载热力图数据失败", e);
        setHeatmapData([]);
        setGridEnterprises({});
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 根据强度值获取颜色（热力图颜色渐变：蓝色->绿色->黄色->红色）
  const getIntensityColor = (intensity) => {
    // 将强度值归一化到0-1
    const normalized = intensity / 100;
    
    if (normalized <= 0.25) {
      // 蓝色系：低密度
      const alpha = 0.3 + normalized * 0.4;
      return `rgba(59, 130, 246, ${alpha})`;
    } else if (normalized <= 0.5) {
      // 绿色系：中低密度
      const alpha = 0.5 + (normalized - 0.25) * 0.3;
      return `rgba(34, 197, 94, ${alpha})`;
    } else if (normalized <= 0.75) {
      // 黄色系：中高密度
      const alpha = 0.6 + (normalized - 0.5) * 0.2;
      return `rgba(251, 191, 36, ${alpha})`;
    } else {
      // 红色系：高密度
      const alpha = 0.7 + (normalized - 0.75) * 0.3;
      return `rgba(239, 68, 68, ${alpha})`;
    }
  };

  // 获取单元格的最大强度值（用于计算颜色）
  const getMaxIntensity = () => {
    if (!heatmapData || heatmapData.length === 0) return 100;
    return Math.max(...heatmapData.map(d => d.intensity));
  };

  const maxIntensity = getMaxIntensity();

  // 获取单元格的企业列表
  const getCellEnterprises = (row, col) => {
    const key = `${row}-${col}`;
    return gridEnterprises[key] || [];
  };

  if (loading) {
    return (
      <div className="card">
        <div style={{ padding: "40px", textAlign: "center", color: "#9ca3af" }}>
          正在加载热力图数据...
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <div className="card-header">
          <h3>企业热力图</h3>
        </div>
        <div className="card-body">
          {/* 热力图 */}
          <div style={{ 
            position: "relative",
            width: "100%",
            padding: "24px",
            backgroundColor: "#ffffff",
            borderRadius: "8px",
            overflow: "auto",
            border: "1px solid #e8eaed"
          }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
              gap: "1px",
              width: `${gridSize * 16}px`,
              margin: "0 auto",
              backgroundColor: "#f3f4f6",
              padding: "1px"
            }}>
              {Array.from({ length: gridSize * gridSize }).map((_, index) => {
                const row = Math.floor(index / gridSize);
                const col = index % gridSize;
                const cellData = heatmapData?.find(d => d.row === row && d.col === col);
                const intensity = cellData ? cellData.intensity : 0;
                const count = cellData ? cellData.count : 0;
                const cellKey = `${row}-${col}`;
                const isHovered = hoveredCell === cellKey;
                const isSelected = selectedCell === cellKey;
                const enterprises = getCellEnterprises(row, col);

                return (
                  <div
                    key={index}
                    style={{
                      width: "16px",
                      height: "16px",
                      backgroundColor: intensity > 0 
                        ? getIntensityColor(intensity) 
                        : "#ffffff",
                      border: isSelected 
                        ? "2px solid #2563eb" 
                        : isHovered 
                        ? "2px solid #10b981" 
                        : "none",
                      borderRadius: "1px",
                      cursor: intensity > 0 ? "pointer" : "default",
                      transition: "all 0.15s",
                      position: "relative",
                      boxShadow: intensity > 0 && !isSelected && !isHovered 
                        ? "0 1px 2px rgba(0, 0, 0, 0.05)" 
                        : "none"
                    }}
                    onMouseEnter={() => {
                      if (intensity > 0) {
                        setHoveredCell(cellKey);
                      }
                    }}
                    onMouseLeave={() => {
                      setHoveredCell(null);
                    }}
                    onClick={() => {
                      if (intensity > 0) {
                        setSelectedCell(selectedCell === cellKey ? null : cellKey);
                      }
                    }}
                    title={intensity > 0 ? `企业数量: ${count}` : ""}
                  />
                );
              })}
            </div>

            {/* 图例 */}
            <div style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "16px",
              marginTop: "20px",
              fontSize: "11px",
              color: "#6b7280"
            }}>
              <span>企业密度</span>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "12px", height: "12px", backgroundColor: "rgba(37, 99, 235, 0.2)", border: "1px solid #2563eb" }}></div>
                <span>低</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "12px", height: "12px", backgroundColor: "rgba(34, 197, 94, 0.6)", border: "1px solid #22c55e" }}></div>
                <span>中</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "12px", height: "12px", backgroundColor: "rgba(239, 68, 68, 0.8)", border: "1px solid #ef4444" }}></div>
                <span>高</span>
              </div>
            </div>
          </div>

          {/* 选中单元格的企业列表 */}
          {selectedCell && getCellEnterprises(
            parseInt(selectedCell.split("-")[0]),
            parseInt(selectedCell.split("-")[1])
          ).length > 0 && (
            <div style={{
              marginTop: "24px",
              border: "1px solid #e8eaed",
              borderRadius: "8px",
              padding: "16px",
              backgroundColor: "#ffffff"
            }}>
              <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "12px", color: "#1f2937" }}>
                该区域企业列表 ({getCellEnterprises(
                  parseInt(selectedCell.split("-")[0]),
                  parseInt(selectedCell.split("-")[1])
                ).length} 户)
              </div>
              <div className="table">
                <div className="table-header">
                  <div>企业名称</div>
                  <div>所属区域</div>
                  <div>存款余额</div>
                  <div>授信额度</div>
                  <div>状态</div>
                </div>
                {getCellEnterprises(
                  parseInt(selectedCell.split("-")[0]),
                  parseInt(selectedCell.split("-")[1])
                ).map((enterprise, index) => (
                  <div 
                    key={index} 
                    className="table-row"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      if (onNavigateToDetail && enterprise.id) {
                        onNavigateToDetail(enterprise.id);
                      }
                    }}
                  >
                    <div>{enterprise.name}</div>
                    <div>{enterprise.region}</div>
                    <div>{enterprise.depositBalance || "—"}</div>
                    <div>{enterprise.creditLimit || "—"}</div>
                    <div>
                      <span className={`tag ${enterprise.isInHouse ? "tag-success" : "tag-warning"}`}>
                        {enterprise.isInHouse ? "我行客户" : "非我行客户"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 悬停提示 */}
          {hoveredCell && hoveredCell !== selectedCell && getCellEnterprises(
            parseInt(hoveredCell.split("-")[0]),
            parseInt(hoveredCell.split("-")[1])
          ).length > 0 && (
            <div style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              backgroundColor: "#1f2937",
              color: "#ffffff",
              padding: "8px 12px",
              borderRadius: "6px",
              fontSize: "11px",
              zIndex: 1000,
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
            }}>
              <div style={{ marginBottom: "4px", fontWeight: "500" }}>
                企业数量: {getCellEnterprises(
                  parseInt(hoveredCell.split("-")[0]),
                  parseInt(hoveredCell.split("-")[1])
                ).length}
              </div>
              <div style={{ fontSize: "10px", opacity: "0.8" }}>
                点击查看详情
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

