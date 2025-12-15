import React, { useMemo, useState } from "react";

export const CustomerOverview = ({
  customers = [],
  userRole = "rm",
  currentUserName = "",
  onNavigateToDetail
}) => {
  const [searchKeyword, setSearchKeyword] = useState("");

  const searchResults = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) {
      return [];
    }
    return customers.filter((c) => {
      if (!c.name.toLowerCase().includes(keyword)) {
        return false;
      }
      if (!c.isInHouse) {
        return true;
      }
      if (userRole !== "rm") {
        return true;
      }
      return c.manager === currentUserName;
    });
  }, [customers, searchKeyword, userRole, currentUserName]);

  return (
    <div className="page" id="customer-overview">
      <div className="card">
        <div style={{ padding: "20px 0" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              maxWidth: "600px",
              margin: "0 auto"
            }}
          >
            <input
              type="text"
              placeholder="输入客户名称关键字进行搜索..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              style={{
                flex: 1,
                padding: "10px 16px",
                fontSize: "14px",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                outline: "none"
              }}
              onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
            <button
              className="primary-button"
              type="button"
              onClick={() => {}}
              style={{ padding: "10px 20px" }}
            >
              搜索
            </button>
          </div>
        </div>
      </div>

      {searchKeyword.trim() && (
        <div className="card">
          <div className="card-header">
            <h3>
              查询结果
              {searchResults.length > 0 && (
                <span style={{ fontSize: "13px", fontWeight: "normal", color: "#6b7280", marginLeft: "8px" }}>
                  （共找到 {searchResults.length} 条）
                </span>
              )}
            </h3>
          </div>
          {searchResults.length === 0 ? (
            <div className="right-empty-text" style={{ padding: "40px 0", textAlign: "center" }}>
              未找到匹配的客户，请尝试其他关键词
            </div>
          ) : (
            <div className="list">
              {searchResults.map((c) => (
                <div
                  key={c.id}
                  className="list-item"
                  onClick={() => onNavigateToDetail && onNavigateToDetail(c.id)}
                  style={{ cursor: "pointer" }}
                >
                  <div>
                    <div className="list-title">{c.name}</div>
                    <div className="list-subtitle">
                      {c.industry} · 等级 {c.level} · 管户客户经理 {c.manager} · 授信 {c.creditLimit}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <span
                      className={`tag ${
                        c.isInHouse ? "tag-primary" : "tag-info"
                      }`}
                    >
                      {c.isInHouse ? "我行客户" : "非我行客户"}
                    </span>
                    <span
                      className={`tag ${
                        c.levelTag === "core"
                          ? "tag-primary"
                          : c.levelTag === "important"
                          ? "tag-success"
                          : "tag-warning"
                      }`.trim()}
                    >
                      {c.level}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};


