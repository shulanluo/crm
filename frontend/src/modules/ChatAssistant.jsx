import React, { useState } from "react";

export const ChatAssistant = ({
  onNavigate,
  activeKey,
  currentCustomer,
  userRole,
  assistantType,
  defaultQuestion,
  onNavigateToDueDiligence
}) => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const question = input.trim();
    if (!question) return;

    const userMsg = { role: "user", content: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      setLoading(true);
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          context: {
            activeMenuKey: activeKey,
            userRole,
            assistantType: assistantType || null,
            currentCustomer: currentCustomer
              ? {
                  id: currentCustomer.id,
                  name: currentCustomer.name,
                  industry: currentCustomer.industry,
                  level: currentCustomer.level,
                  manager: currentCustomer.manager
                }
              : null
          }
        })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          suggestions: data.suggestions || []
        }
      ]);
    } catch (err) {
      console.error("请求助手接口失败", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "抱歉，当前无法响应请求，请稍后再试。",
          suggestions: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (menuKey) => {
    if (onNavigate) {
      onNavigate(menuKey);
    }
  };

  const handleRecommendationClick = async (question) => {
    setInput(question);
    const userMsg = { role: "user", content: question };
    setMessages([userMsg]);
    setInput("");

    try {
      setLoading(true);
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          context: {
            activeMenuKey: activeKey,
            userRole,
            assistantType: assistantType || null,
            currentCustomer: currentCustomer
              ? {
                  id: currentCustomer.id,
                  name: currentCustomer.name,
                  industry: currentCustomer.industry,
                  level: currentCustomer.level,
                  manager: currentCustomer.manager
                }
              : null
          }
        })
      });
      const data = await res.json();
      setMessages([
        userMsg,
        {
          role: "assistant",
          content: data.answer,
          suggestions: data.suggestions || []
        }
      ]);
    } catch (err) {
      console.error("请求助手接口失败", err);
      setMessages([
        userMsg,
        {
          role: "assistant",
          content: "抱歉，当前无法响应请求，请稍后再试。",
          suggestions: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-assistant">
      <div className="chat-card">
        <div className="chat-header">
          <div>
            <span className="chat-title">AI 智能助手</span>
            <span className="chat-subtitle">
              问问题 · 找功能 · 快速导航
            </span>
          </div>
          <button
            type="button"
            className="chat-toggle-btn"
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? "展开" : "收起"}
          </button>
        </div>
        {!collapsed && (
          <>
            <div className="chat-body">
              {messages.length === 0 ? (
                <div className="chat-recommendations">
                  <div className="chat-recommendations-title">推荐助手</div>
                  <div className="chat-recommendations-grid">
                    <button
                      type="button"
                      className="chat-recommendation-btn"
                      onClick={() => handleRecommendationClick("金融服务方案助手")}
                    >
                      金融服务方案助手
                    </button>
                    <button
                      type="button"
                      className="chat-recommendation-btn"
                      onClick={() => handleRecommendationClick("定价测算助手")}
                    >
                      定价测算助手
                    </button>
                    <button
                      type="button"
                      className="chat-recommendation-btn"
                      onClick={() => handleRecommendationClick("合规助手")}
                    >
                      合规助手
                    </button>
                    <button
                      type="button"
                      className="chat-recommendation-btn"
                      onClick={() => {
                        if (onNavigateToDueDiligence) {
                          // 如果有客户信息，传递客户信息；否则只跳转到尽调助手页面
                          onNavigateToDueDiligence(
                            currentCustomer?.id || null,
                            currentCustomer?.name || null,
                            null
                          );
                        } else {
                          handleRecommendationClick("尽调助手");
                        }
                      }}
                    >
                      尽调助手
                    </button>
                    <button
                      type="button"
                      className="chat-recommendation-btn"
                      onClick={() => handleRecommendationClick("营销助手")}
                    >
                      营销助手
                    </button>
                    <button
                      type="button"
                      className="chat-recommendation-btn"
                      onClick={() => handleRecommendationClick("贷后助手")}
                    >
                      贷后助手
                    </button>
                  </div>
                </div>
              ) : (
                messages.slice(-4).map((msg, index) => (
                  <div
                    key={index}
                    className={`chat-message chat-message-${msg.role}`}
                  >
                    <div className="chat-bubble">{msg.content}</div>
                    {msg.role === "assistant" && msg.suggestions?.length > 0 && (
                      <div className="chat-suggestions">
                        {msg.suggestions.map((s) => (
                          <button
                            key={`${s.menuKey}-${s.label}`}
                            className="chat-suggestion-btn"
                            type="button"
                            onClick={() =>
                              onNavigate?.(s.menuKey, s.filters || {})
                            }
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            <form className="chat-input-row" onSubmit={handleSubmit}>
              <input
                className="chat-input"
                placeholder="在这里输入你的问题，例如：我想查看某个客户的授信情况 / 帮我看看当前团队业绩..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button
                type="submit"
                className="primary-button chat-send-btn"
                disabled={loading}
              >
                {loading ? "思考中..." : "发送"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};


