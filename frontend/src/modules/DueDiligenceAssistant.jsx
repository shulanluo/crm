import React, { useState, useEffect } from "react";

export const DueDiligenceAssistant = ({ customerId, customerName, todoId, onBack }) => {
  const [checklist, setChecklist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [analysis, setAnalysis] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (customerId) params.append("customerId", customerId);
        if (todoId) params.append("todoId", todoId);
        
        const res = await fetch(`/api/assistant/due-diligence/checklist?${params}`);
        if (!res.ok) throw new Error("获取尽调清单失败");
        const data = await res.json();
        setChecklist(data.checklist || []);
      } catch (err) {
        console.error("加载尽调清单失败", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChecklist();
  }, [customerId, todoId]);

  const handleStepComplete = async (stepIndex) => {
    try {
      const res = await fetch("/api/assistant/due-diligence/step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stepIndex,
          customerId,
          todoId,
          checklistItem: checklist[stepIndex]
        })
      });
      if (!res.ok) throw new Error("更新步骤失败");
      const data = await res.json();
      
      // 更新清单项状态
      const updatedChecklist = [...checklist];
      updatedChecklist[stepIndex] = {
        ...updatedChecklist[stepIndex],
        status: "completed",
        notes: data.notes
      };
      setChecklist(updatedChecklist);
      
      // 如果所有步骤完成，生成分析
      if (stepIndex === checklist.length - 1) {
        await generateAnalysis();
      }
    } catch (err) {
      console.error("更新步骤失败", err);
      alert("更新步骤失败，请重试");
    }
  };

  const generateAnalysis = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/assistant/due-diligence/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          todoId,
          checklist
        })
      });
      if (!res.ok) throw new Error("生成分析失败");
      const data = await res.json();
      setAnalysis(data.analysis);
    } catch (err) {
      console.error("生成分析失败", err);
      alert("生成分析失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/assistant/due-diligence/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          todoId,
          checklist,
          analysis
        })
      });
      if (!res.ok) throw new Error("生成报告失败");
      const data = await res.json();
      setReport(data.report);
    } catch (err) {
      console.error("生成报告失败", err);
      alert("生成报告失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  if (loading && checklist.length === 0) {
    return (
      <div className="page" id="due-diligence-assistant">
        <div className="card" style={{ padding: "40px", textAlign: "center" }}>
          正在加载尽调清单...
        </div>
      </div>
    );
  }

  return (
    <div className="page" id="due-diligence-assistant">
      {onBack && (
        <div style={{ marginBottom: "16px" }}>
          <button className="text-button" onClick={onBack} style={{ marginBottom: "16px" }}>
            ← 返回
          </button>
        </div>
      )}

      {/* 页面标题 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>尽调助手</h3>
        </div>
        <div className="card-body">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "4px" }}>
                客户名称
              </div>
              <div style={{ fontSize: "16px", fontWeight: "500" }}>
                {customerName || "待选择客户"}
              </div>
            </div>
            {checklist.length > 0 && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "4px" }}>
                  完成进度
                </div>
                <div style={{ fontSize: "16px", fontWeight: "500", color: "#2563eb" }}>
                  {checklist.filter(item => item.status === "completed").length} / {checklist.length}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 尽调清单 */}
      {checklist.length > 0 && (
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <h3>尽调清单</h3>
          </div>
          <div className="card-body">
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {checklist.map((item, index) => (
                <div
                  key={index}
                  style={{
                    padding: "16px",
                    border: "1px solid #e8eaed",
                    borderRadius: "8px",
                    backgroundColor: item.status === "completed" ? "#f0fdf4" : "#ffffff"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        fontSize: "14px", 
                        fontWeight: "500", 
                        marginBottom: "4px",
                        color: item.status === "completed" ? "#16a34a" : "#1f2937"
                      }}>
                        {index + 1}. {item.title}
                      </div>
                      {item.description && (
                        <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
                          {item.description}
                        </div>
                      )}
                      {item.notes && (
                        <div style={{ 
                          fontSize: "12px", 
                          color: "#059669", 
                          padding: "8px",
                          backgroundColor: "#ecfdf5",
                          borderRadius: "6px",
                          marginTop: "8px"
                        }}>
                          <strong>完成说明：</strong>{item.notes}
                        </div>
                      )}
                    </div>
                    <div style={{ marginLeft: "16px" }}>
                      {item.status === "completed" ? (
                        <span style={{
                          fontSize: "11px",
                          padding: "4px 10px",
                          backgroundColor: "#16a34a",
                          color: "#ffffff",
                          borderRadius: "12px",
                          fontWeight: "500"
                        }}>
                          ✓ 已完成
                        </span>
                      ) : (
                        <button
                          className="primary-button"
                          onClick={() => handleStepComplete(index)}
                          style={{
                            padding: "6px 14px",
                            fontSize: "11px"
                          }}
                        >
                          标记完成
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 分析结果 */}
      {analysis && (
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <h3>分析结果</h3>
          </div>
          <div className="card-body">
            {analysis.sections && analysis.sections.map((section, index) => (
              <div key={index} style={{ marginBottom: "20px" }}>
                <div style={{ 
                  fontSize: "14px", 
                  fontWeight: "500", 
                  marginBottom: "8px",
                  color: "#1f2937"
                }}>
                  {section.title}
                </div>
                <div style={{ 
                  fontSize: "13px", 
                  color: "#4b5563",
                  lineHeight: "1.6",
                  padding: "12px",
                  backgroundColor: "#f9fafb",
                  borderRadius: "6px"
                }}>
                  {section.content}
                </div>
              </div>
            ))}
            {analysis.risks && analysis.risks.length > 0 && (
              <div style={{ marginTop: "20px" }}>
                <div style={{ 
                  fontSize: "14px", 
                  fontWeight: "500", 
                  marginBottom: "8px",
                  color: "#dc2626"
                }}>
                  风险提示
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {analysis.risks.map((risk, index) => (
                    <div key={index} style={{
                      padding: "10px",
                      backgroundColor: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: "#991b1b"
                    }}>
                      <strong>{risk.level}:</strong> {risk.description}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="card">
        <div className="card-body">
          <div style={{ display: "flex", gap: "12px" }}>
            {checklist.length > 0 && checklist.every(item => item.status === "completed") && !analysis && (
              <button
                className="primary-button"
                onClick={generateAnalysis}
                disabled={loading}
              >
                {loading ? "生成中..." : "生成分析"}
              </button>
            )}
            {analysis && !report && (
              <button
                className="primary-button"
                onClick={generateReport}
                disabled={loading}
              >
                {loading ? "生成中..." : "生成尽调报告"}
              </button>
            )}
            {report && (
              <a
                href={report.downloadUrl}
                download={report.filename}
                className="primary-button"
                style={{ textDecoration: "none", display: "inline-block" }}
              >
                下载尽调报告
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


