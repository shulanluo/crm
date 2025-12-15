import React, { useState, useEffect } from "react";

export const ProcessDetail = ({ processId, onBack, onNavigateToCustomerDetail }) => {
  const [process, setProcess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [action, setAction] = useState(""); // approve, reject, return
  const [comment, setComment] = useState("");

  useEffect(() => {
    const fetchProcessDetail = async () => {
      if (!processId) {
        setError("流程ID不能为空");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/process/${processId}`);
        if (!res.ok) {
          throw new Error("获取流程详情失败");
        }
        const json = await res.json();
        setProcess(json.process);
      } catch (e) {
        console.error("加载流程详情失败", e);
        setError(e.message || "加载流程详情失败");
      } finally {
        setLoading(false);
      }
    };

    fetchProcessDetail();
  }, [processId]);

  const handleSubmit = async () => {
    if (!action) {
      alert("请选择处理操作");
      return;
    }

    try {
      const res = await fetch(`/api/process/${processId}/handle`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action,
          comment
        })
      });

      if (!res.ok) {
        throw new Error("提交处理失败");
      }

      alert(action === "approve" ? "审批通过" : action === "reject" ? "已拒绝" : "已退回");
      if (onBack) {
        onBack();
      }
    } catch (e) {
      console.error("提交处理失败", e);
      alert("提交处理失败，请重试");
    }
  };

  if (loading) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        正在加载流程详情...
      </div>
    );
  }

  if (error || !process) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        <div style={{ color: "#ef4444", marginBottom: "16px" }}>
          {error || "流程不存在"}
        </div>
        {onBack && (
          <button className="primary-button" onClick={onBack}>
            返回
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="page" id="process-detail">
      <div style={{ marginBottom: "16px" }}>
        {onBack && (
          <button
            className="text-button"
            onClick={onBack}
            style={{ marginBottom: "16px" }}
          >
            ← 返回
          </button>
        )}
      </div>

      {/* 流程基本信息 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>流程信息</h3>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span
              className={`tag ${
                process.priority === "high"
                  ? "tag-danger"
                  : process.priority === "medium"
                  ? "tag-warning"
                  : "tag-info"
              }`.trim()}
            >
              {process.priority === "high"
                ? "高优先级"
                : process.priority === "medium"
                ? "中优先级"
                : "低优先级"}
            </span>
          </div>
        </div>
        <div className="card-body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "16px"
            }}
          >
            <div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                流程名称
              </div>
              <div style={{ fontSize: "14px", fontWeight: "500" }}>{process.name}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                客户名称
              </div>
              <div 
                style={{ 
                  fontSize: "14px",
                  color: process.customerId ? "#2563eb" : "#1f2937",
                  cursor: process.customerId ? "pointer" : "default",
                  textDecoration: process.customerId ? "underline" : "none"
                }}
                onClick={() => {
                  if (process.customerId && onNavigateToCustomerDetail) {
                    onNavigateToCustomerDetail(process.customerId);
                  }
                }}
                onMouseEnter={(e) => {
                  if (process.customerId) {
                    e.currentTarget.style.color = "#1d4ed8";
                  }
                }}
                onMouseLeave={(e) => {
                  if (process.customerId) {
                    e.currentTarget.style.color = "#2563eb";
                  }
                }}
              >
                {process.customerName}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                当前节点
              </div>
              <div style={{ fontSize: "14px" }}>{process.currentNode}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                接收时间
              </div>
              <div style={{ fontSize: "14px" }}>{process.receivedAt}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                截止时间
              </div>
              <div style={{ fontSize: "14px", color: process.isOverdue ? "#ef4444" : "#1f2937" }}>
                {process.dueTime}
                {process.isOverdue && <span style={{ marginLeft: "8px", fontSize: "12px" }}>（已逾期）</span>}
              </div>
            </div>
            {process.flowId && (
              <div>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                  流程编号
                </div>
                <div style={{ fontSize: "14px" }}>{process.flowId}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 流程内容 */}
      {process.content && (
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <h3>流程内容</h3>
          </div>
          <div className="card-body">
            {process.content.map((item, index) => (
              <div key={index} style={{ marginBottom: "16px", paddingBottom: "16px", borderBottom: index < process.content.length - 1 ? "1px solid #e8eaed" : "none" }}>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                  {item.label}
                </div>
                <div style={{ fontSize: "14px", color: "#1f2937" }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 流程流转轨迹 */}
      {process.timeline && process.timeline.length > 0 && (
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <h3>流程流转轨迹</h3>
          </div>
          <div className="card-body">
            <div className="flow-timeline">
              {process.timeline.map((step) => (
                <div
                  key={step.id}
                  className={`flow-step ${
                    step.status === "done"
                      ? "done"
                      : step.status === "active"
                      ? "active"
                      : ""
                  }`.trim()}
                >
                  <div className="flow-title">{step.title}</div>
                  <div className="flow-meta">{step.meta}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 处理操作 */}
      <div className="card">
        <div className="card-header">
          <h3>处理操作</h3>
        </div>
        <div className="card-body">
          <div style={{ marginBottom: "16px" }}>
            <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
              选择操作
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="action"
                  value="approve"
                  checked={action === "approve"}
                  onChange={(e) => setAction(e.target.value)}
                />
                <span style={{ fontSize: "13px" }}>通过</span>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="action"
                  value="reject"
                  checked={action === "reject"}
                  onChange={(e) => setAction(e.target.value)}
                />
                <span style={{ fontSize: "13px" }}>拒绝</span>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="action"
                  value="return"
                  checked={action === "return"}
                  onChange={(e) => setAction(e.target.value)}
                />
                <span style={{ fontSize: "13px" }}>退回</span>
              </label>
            </div>
          </div>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
              处理意见
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="请输入处理意见..."
              rows={4}
              style={{
                width: "100%",
                padding: "8px 12px",
                fontSize: "13px",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                outline: "none",
                resize: "vertical"
              }}
            />
          </div>
          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
            <button
              className="secondary-button"
              onClick={onBack}
            >
              取消
            </button>
            <button
              className="primary-button"
              onClick={handleSubmit}
              disabled={!action}
            >
              提交
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

