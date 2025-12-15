import React, { useState, useEffect } from "react";

export const TodoDetail = ({ todoId, onBack, onNavigateToCustomerDetail, onNavigateToDueDiligence }) => {
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [action, setAction] = useState(""); // complete, postpone, cancel
  const [comment, setComment] = useState("");

  useEffect(() => {
    const fetchTodoDetail = async () => {
      if (!todoId) {
        setError("任务ID不能为空");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/todos/${todoId}`);
        if (!res.ok) {
          throw new Error("获取任务详情失败");
        }
        const json = await res.json();
        setTodo(json.todo);
      } catch (e) {
        console.error("加载任务详情失败", e);
        setError(e.message || "加载任务详情失败");
      } finally {
        setLoading(false);
      }
    };

    fetchTodoDetail();
  }, [todoId]);

  const handleSubmit = async () => {
    if (!action) {
      alert("请选择处理操作");
      return;
    }

    try {
      const res = await fetch(`/api/todos/${todoId}/handle`, {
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

      const result = await res.json();
      alert(
        action === "complete"
          ? "任务已完成"
          : action === "postpone"
          ? "任务已延期"
          : "任务已取消"
      );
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
        正在加载任务详情...
      </div>
    );
  }

  if (error || !todo) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        <div style={{ color: "#ef4444", marginBottom: "16px" }}>
          {error || "任务不存在"}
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
    <div className="page" id="todo-detail">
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

      {/* 任务基本信息 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>任务信息</h3>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span
              className={`tag ${
                todo.priority === "high"
                  ? "tag-danger"
                  : todo.priority === "medium"
                  ? "tag-warning"
                  : "tag-info"
              }`.trim()}
            >
              {todo.priority === "high"
                ? "高优先级"
                : todo.priority === "medium"
                ? "中优先级"
                : "低优先级"}
            </span>
            {todo.status && (
              <span
                className={`tag ${
                  todo.status === "completed"
                    ? "tag-success"
                    : todo.status === "pending"
                    ? "tag-warning"
                    : "tag-info"
                }`.trim()}
              >
                {todo.status === "completed"
                  ? "已完成"
                  : todo.status === "pending"
                  ? "待处理"
                  : "进行中"}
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
                任务标题
              </div>
              <div style={{ fontSize: "16px", fontWeight: "500" }}>{todo.title}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                关联客户
              </div>
              <div 
                style={{ 
                  fontSize: "14px",
                  color: todo.customerId ? "#2563eb" : "#1f2937",
                  cursor: todo.customerId ? "pointer" : "default",
                  textDecoration: todo.customerId ? "underline" : "none"
                }}
                onClick={() => {
                  if (todo.customerId && onNavigateToCustomerDetail) {
                    onNavigateToCustomerDetail(todo.customerId);
                  }
                }}
                onMouseEnter={(e) => {
                  if (todo.customerId) {
                    e.currentTarget.style.color = "#1d4ed8";
                  }
                }}
                onMouseLeave={(e) => {
                  if (todo.customerId) {
                    e.currentTarget.style.color = "#2563eb";
                  }
                }}
              >
                {todo.customerName}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                截止时间
              </div>
              <div style={{ fontSize: "14px", color: todo.isOverdue ? "#ef4444" : "#1f2937" }}>
                {todo.deadline}
                {todo.isOverdue && <span style={{ marginLeft: "8px", fontSize: "12px" }}>（已逾期）</span>}
              </div>
            </div>
            {todo.createdAt && (
              <div>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                  创建时间
                </div>
                <div style={{ fontSize: "14px" }}>{todo.createdAt}</div>
              </div>
            )}
            {todo.assignee && (
              <div>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                  负责人
                </div>
                <div style={{ fontSize: "14px" }}>{todo.assignee}</div>
              </div>
            )}
            {todo.category && (
              <div>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
                  任务类型
                </div>
                <div style={{ fontSize: "14px" }}>{todo.category}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 任务内容 */}
      {todo.description && (
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <h3>任务描述</h3>
          </div>
          <div className="card-body">
            <div style={{ fontSize: "14px", lineHeight: "1.6", color: "#1f2937" }}>
              {todo.description}
            </div>
            {todo.details && (
              <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e8eaed" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
                  详细信息
                </div>
                <div style={{ fontSize: "14px", lineHeight: "1.6", color: "#1f2937" }}>
                  {todo.details}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 相关文件或链接 */}
      {todo.attachments && todo.attachments.length > 0 && (
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <h3>相关附件</h3>
          </div>
          <div className="card-body">
            <div className="list">
              {todo.attachments.map((attachment, index) => (
                <div key={index} className="list-item">
                  <div>
                    <div className="list-title">{attachment.name}</div>
                    {attachment.size && (
                      <div className="list-subtitle">大小: {attachment.size}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 处理操作 */}
      {todo.status !== "completed" && (
        <div className="card">
          <div className="card-header">
            <h3>处理操作</h3>
          </div>
          <div className="card-body">
            {/* 尽调助手按钮 - 仅对客户授信尽调任务显示 */}
            {todo.title && todo.title.includes("客户授信尽调") && (
              <div style={{ marginBottom: "20px", paddingBottom: "20px", borderBottom: "1px solid #e8eaed" }}>
                <div style={{ 
                  fontSize: "12px", 
                  color: "#6b7280", 
                  marginBottom: "8px",
                  fontWeight: "500"
                }}>
                  智能助手
                </div>
                <button
                  className="primary-button"
                  onClick={() => {
                    if (onNavigateToDueDiligence) {
                      onNavigateToDueDiligence(todo.customerId, todo.customerName, todoId);
                    } else {
                      // 如果没有导航函数，提示用户使用右侧AI助手
                      const message = `尽调助手功能\n\n请在页面右侧的"智能助手"模块中，输入以下问题开始尽调工作：\n\n"我需要完成客户 ${todo.customerName} 的授信尽调工作，请协助我进行尽职调查。"\n\nAI助手将帮助您：\n• 制定尽调清单\n• 分析企业基本情况\n• 评估经营和财务状况\n• 识别风险因素\n• 生成尽调报告`;
                      alert(message);
                    }
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 16px",
                    fontSize: "13px",
                    fontWeight: "500",
                    backgroundColor: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1d4ed8";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#2563eb";
                  }}
                >
                  <span>🤖</span>
                  <span>尽调助手</span>
                </button>
                <div style={{ 
                  marginTop: "8px", 
                  fontSize: "11px", 
                  color: "#6b7280",
                  textAlign: "center",
                  lineHeight: "1.4"
                }}>
                  点击查看使用说明，然后在右侧智能助手模块中开始尽调工作
                </div>
              </div>
            )}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
                选择操作
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="action"
                    value="complete"
                    checked={action === "complete"}
                    onChange={(e) => setAction(e.target.value)}
                  />
                  <span style={{ fontSize: "13px" }}>完成任务</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="action"
                    value="postpone"
                    checked={action === "postpone"}
                    onChange={(e) => setAction(e.target.value)}
                  />
                  <span style={{ fontSize: "13px" }}>延期处理</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="action"
                    value="cancel"
                    checked={action === "cancel"}
                    onChange={(e) => setAction(e.target.value)}
                  />
                  <span style={{ fontSize: "13px" }}>取消任务</span>
                </label>
              </div>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
                处理备注
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="请输入处理备注..."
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
      )}

      {/* 已完成任务显示 */}
      {todo.status === "completed" && (
        <div className="card">
          <div className="card-body">
            <div style={{ padding: "20px", textAlign: "center", color: "#10b981" }}>
              <div style={{ fontSize: "16px", fontWeight: "500", marginBottom: "8px" }}>
                任务已完成
              </div>
              {todo.completedAt && (
                <div style={{ fontSize: "13px", color: "#6b7280" }}>
                  完成时间: {todo.completedAt}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

