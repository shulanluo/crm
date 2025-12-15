import React, { useState, useEffect } from "react";

export const AlertDetail = ({ alertId, onBack }) => {
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAlertDetail = async () => {
      if (!alertId) {
        setError("提醒ID不能为空");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/alerts/${alertId}`);
        if (!res.ok) {
          throw new Error("获取提醒详情失败");
        }
        const json = await res.json();
        setAlert(json.alert);
      } catch (e) {
        console.error("加载提醒详情失败", e);
        setError(e.message || "加载提醒详情失败");
      } finally {
        setLoading(false);
      }
    };

    fetchAlertDetail();
  }, [alertId]);

  if (loading) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        正在加载提醒详情...
      </div>
    );
  }

  if (error || !alert) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        <div style={{ color: "#ef4444", marginBottom: "16px" }}>
          {error || "提醒不存在"}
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
    <div className="page" id="alert-detail">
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

      {/* 提醒基本信息 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>提醒信息</h3>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span
              className={`tag ${
                alert.priority === "high"
                  ? "tag-danger"
                  : alert.priority === "medium"
                  ? "tag-warning"
                  : "tag-info"
              }`.trim()}
            >
              {alert.priority === "high"
                ? "高优先级"
                : alert.priority === "medium"
                ? "中优先级"
                : "低优先级"}
            </span>
            {alert.status && (
              <span
                className={`tag ${
                  alert.status === "read"
                    ? "tag-success"
                    : alert.status === "pending"
                    ? "tag-warning"
                    : "tag-info"
                }`.trim()}
              >
                {alert.status === "read" ? "已处理" : alert.status === "pending" ? "待处理" : "未读"}
              </span>
            )}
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
                提醒标题
              </div>
              <div style={{ fontSize: "16px", fontWeight: "500" }}>{alert.title}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                提醒时间
              </div>
              <div style={{ fontSize: "14px" }}>{alert.time}</div>
            </div>
            {alert.date && (
              <div>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                  提醒日期
                </div>
                <div style={{ fontSize: "14px" }}>{alert.date}</div>
              </div>
            )}
            {alert.type && (
              <div>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                  提醒类型
                </div>
                <div style={{ fontSize: "14px" }}>{alert.type}</div>
              </div>
            )}
            {alert.source && (
              <div>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                  来源
                </div>
                <div style={{ fontSize: "14px" }}>{alert.source}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 提醒内容 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>提醒内容</h3>
        </div>
        <div className="card-body">
          <div style={{ fontSize: "14px", lineHeight: "1.6", color: "#1f2937" }}>
            {alert.description}
          </div>
          {alert.details && (
            <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e8eaed" }}>
              <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
                详细信息
              </div>
              <div style={{ fontSize: "14px", lineHeight: "1.6", color: "#1f2937" }}>
                {alert.details}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 相关客户信息 */}
      {alert.relatedCustomers && alert.relatedCustomers.length > 0 && (
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <h3>相关客户</h3>
          </div>
          <div className="card-body">
            <div className="list">
              {alert.relatedCustomers.map((customer) => (
                <div key={customer.id || customer.name} className="list-item">
                  <div>
                    <div className="list-title">{customer.name}</div>
                    {customer.customerNo && (
                      <div className="list-subtitle">客户号: {customer.customerNo}</div>
                    )}
                    {customer.description && (
                      <div className="list-subtitle">{customer.description}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 操作建议 */}
      {alert.suggestions && alert.suggestions.length > 0 && (
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <h3>操作建议</h3>
          </div>
          <div className="card-body">
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {alert.suggestions.map((suggestion, index) => (
                <li
                  key={index}
                  style={{
                    padding: "12px 0",
                    borderBottom: index < alert.suggestions.length - 1 ? "1px solid #e8eaed" : "none",
                    fontSize: "14px",
                    lineHeight: "1.6",
                    color: "#1f2937"
                  }}
                >
                  <span style={{ marginRight: "8px", color: "#2563eb" }}>•</span>
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="card">
        <div className="card-body">
          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
            <button
              className="secondary-button"
              onClick={onBack}
            >
              返回
            </button>
            {alert.status !== "read" && (
              <button
                className="primary-button"
                onClick={async () => {
                  try {
                    const res = await fetch(`/api/alerts/${alertId}/mark-read`, {
                      method: "POST"
                    });
                    if (res.ok) {
                      setAlert({ ...alert, status: "read" });
                    }
                  } catch (e) {
                    console.error("标记已读失败", e);
                  }
                }}
              >
                标记已读
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


