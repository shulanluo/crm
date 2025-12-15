import React, { useState, useEffect } from "react";

export const CustomerDetail = ({ customerId, onBack, onNavigateToProcessDetail }) => {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("focus"); // focus, basic, performance, journey, sciTech
  const [tabData, setTabData] = useState(null);

  useEffect(() => {
    const fetchCustomerDetail = async () => {
      if (!customerId) {
        setError("客户ID不能为空");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/customers/${customerId}`);
        if (!res.ok) {
          throw new Error("获取客户详情失败");
        }
        const json = await res.json();
        setCustomer(json.customer);
      } catch (e) {
        console.error("加载客户详情失败", e);
        setError(e.message || "加载客户详情失败");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerDetail();
  }, [customerId]);

  // 加载tab数据
  useEffect(() => {
    const fetchTabData = async () => {
      if (!customerId || !activeTab) return;

      try {
        const res = await fetch(`/api/customers/${customerId}/tabs/${activeTab}`);
        if (res.ok) {
          const json = await res.json();
          setTabData(json.data);
        }
      } catch (e) {
        console.error("加载tab数据失败", e);
      }
    };

    fetchTabData();
  }, [customerId, activeTab]);

  if (loading) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        正在加载客户详情...
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        <div style={{ color: "#ef4444", marginBottom: "16px" }}>
          {error || "客户不存在"}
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
    <div className="page" id="customer-detail">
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

      {/* 顶部客户基础信息区域 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
          {/* 左侧：头像 */}
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              backgroundColor: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>

          {/* 中间：客户信息 */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "12px", marginTop: "0" }}>
              {customer.name}
            </h2>
            <div style={{ marginBottom: "8px", fontSize: "13px", color: "#6b7280" }}>
              客户号: {customer.customerNo || "—"}
            </div>
            {customer.firstAccountDate && (
              <div style={{ marginBottom: "8px", fontSize: "13px", color: "#6b7280" }}>
                首次开立账户日期: {customer.firstAccountDate}
              </div>
            )}
            {customer.address && (
              <div style={{ marginBottom: "8px", fontSize: "13px", color: "#6b7280", display: "flex", alignItems: "flex-start", gap: "6px" }}>
                <span style={{ marginTop: "2px" }}>📍</span>
                <span style={{ flex: 1 }}>{customer.address}</span>
              </div>
            )}
            <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
              <button
                className="icon-button"
                style={{ width: "28px", height: "28px", padding: "0", fontSize: "14px" }}
                title="编辑"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button
                className="icon-button"
                style={{ width: "28px", height: "28px", padding: "0", fontSize: "14px" }}
                title="添加"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </button>
            </div>
          </div>

          {/* 右侧：基本信息和客户标签 */}
          <div style={{ width: "480px", flexShrink: 0, marginLeft: "20px" }}>
            {/* 基本信息 */}
            <div style={{ marginBottom: "20px" }}>
              <h3 style={{ fontSize: "14px", fontWeight: "600", marginBottom: "12px", color: "#1f2937" }}>
                基本信息
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", gap: "40px" }}>
                  {customer.establishmentDate && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
                      <span style={{ fontSize: "11px", color: "#6b7280", minWidth: "100px" }}>
                        企业成立日期
                      </span>
                      <span style={{ fontSize: "13px", color: "#1f2937" }}>
                        {customer.establishmentDate}
                      </span>
                    </div>
                  )}
                  {customer.amlRiskLevel && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
                      <span style={{ fontSize: "11px", color: "#6b7280", minWidth: "100px" }}>
                        洗钱风险等级
                      </span>
                      <span style={{ fontSize: "13px", color: "#1f2937" }}>
                        {customer.amlRiskLevel}
                      </span>
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "40px" }}>
                  {customer.industry && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
                      <span style={{ fontSize: "11px", color: "#6b7280", minWidth: "100px" }}>
                        客户行业
                      </span>
                      <span style={{ fontSize: "13px", color: "#1f2937" }}>
                        {customer.industry}
                      </span>
                    </div>
                  )}
                  {customer.assessmentDate && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
                      <span style={{ fontSize: "11px", color: "#6b7280", minWidth: "100px" }}>
                        评定时间
                      </span>
                      <span style={{ fontSize: "13px", color: "#1f2937" }}>
                        {customer.assessmentDate}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 客户标签 */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                <h3 style={{ 
                  fontSize: "14px", 
                  fontWeight: "600", 
                  margin: "0", 
                  padding: "0",
                  lineHeight: "1.5",
                  color: "#1f2937", 
                  flexShrink: 0 
                }}>
                  客户标签
                </h3>
                {((customer.baseInfo?.tags && customer.baseInfo.tags.length > 0) || (customer.tags && customer.tags.length > 0)) ? (
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                    {(customer.baseInfo?.tags || customer.tags || []).map((tag) => (
                      <span key={tag} className="tag tag-info" style={{ lineHeight: "1.5" }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: "12px", color: "#9ca3af", lineHeight: "1.5" }}>暂无标签</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab导航 */}
      <div className="card" style={{ marginBottom: "16px", padding: "0" }}>
        <div style={{ 
          display: "flex", 
          borderBottom: "1px solid #e8eaed",
          padding: "0 8px"
        }}>
          <button
            className={`tab-button ${activeTab === "focus" ? "active" : ""}`}
            onClick={() => setActiveTab("focus")}
            style={{
              padding: "12px 10px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontSize: "13px",
              color: activeTab === "focus" ? "#2563eb" : "#6b7280",
              borderBottom: activeTab === "focus" ? "2px solid #2563eb" : "2px solid transparent",
              fontWeight: activeTab === "focus" ? "600" : "400",
              marginBottom: "-1px"
            }}
          >
            重点关注
          </button>
          <button
            className={`tab-button ${activeTab === "basic" ? "active" : ""}`}
            onClick={() => setActiveTab("basic")}
            style={{
              padding: "12px 10px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontSize: "13px",
              color: activeTab === "basic" ? "#2563eb" : "#6b7280",
              borderBottom: activeTab === "basic" ? "2px solid #2563eb" : "2px solid transparent",
              fontWeight: activeTab === "basic" ? "600" : "400",
              marginBottom: "-1px"
            }}
          >
            基础信息
          </button>
          <button
            className={`tab-button ${activeTab === "performance" ? "active" : ""}`}
            onClick={() => setActiveTab("performance")}
            style={{
              padding: "12px 10px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontSize: "13px",
              color: activeTab === "performance" ? "#2563eb" : "#6b7280",
              borderBottom: activeTab === "performance" ? "2px solid #2563eb" : "2px solid transparent",
              fontWeight: activeTab === "performance" ? "600" : "400",
              marginBottom: "-1px"
            }}
          >
            业绩表现
          </button>
          <button
            className={`tab-button ${activeTab === "journey" ? "active" : ""}`}
            onClick={() => setActiveTab("journey")}
            style={{
              padding: "12px 10px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontSize: "13px",
              color: activeTab === "journey" ? "#2563eb" : "#6b7280",
              borderBottom: activeTab === "journey" ? "2px solid #2563eb" : "2px solid transparent",
              fontWeight: activeTab === "journey" ? "600" : "400",
              marginBottom: "-1px"
            }}
          >
            客户旅程
          </button>
          <button
            className={`tab-button ${activeTab === "sciTech" ? "active" : ""}`}
            onClick={() => setActiveTab("sciTech")}
            style={{
              padding: "12px 10px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontSize: "13px",
              color: activeTab === "sciTech" ? "#2563eb" : "#6b7280",
              borderBottom: activeTab === "sciTech" ? "2px solid #2563eb" : "2px solid transparent",
              fontWeight: activeTab === "sciTech" ? "600" : "400",
              marginBottom: "-1px"
            }}
          >
            科创画像
          </button>
        </div>
      </div>

      {/* Tab内容区域 */}
      <div className="card">
        {activeTab === "focus" && (
          <FocusTab customer={customer} data={tabData} onNavigateToProcessDetail={onNavigateToProcessDetail} />
        )}
        {activeTab === "basic" && (
          <BasicInfoTab customer={customer} />
        )}
        {activeTab === "performance" && (
          <PerformanceTab customer={customer} data={tabData} />
        )}
        {activeTab === "journey" && (
          <JourneyTab customer={customer} data={tabData} />
        )}
        {activeTab === "sciTech" && (
          <SciTechTab customer={customer} data={tabData} />
        )}
      </div>
    </div>
  );
};

// 基础信息Tab
const BasicInfoTab = ({ customer }) => {
  const [activeSubTab, setActiveSubTab] = useState("business");

  // 工商信息子Tab
  const BusinessInfoSubTab = () => {
    const businessInfo = customer.businessInfo || {};
    return (
      <div className="card-body">
        <div style={{ display: "flex", gap: "24px", marginBottom: "24px" }}>
          {/* 左侧：客户信息 */}
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
              客户信息
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  工商注册号
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.registrationNumber || "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  注册资金
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {customer.baseInfo?.registeredCapital || "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  营业期限
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.businessDuration 
                    ? `${businessInfo.businessDuration.start}~${businessInfo.businessDuration.end}`
                    : "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  企业类型
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.enterpriseType || "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px", lineHeight: "1.5" }}>
                  注册地址
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937", lineHeight: "1.5" }}>
                  {businessInfo.registeredAddress || customer.address || "—"}
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：工商信息 */}
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
              工商信息
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  统一社会信用代码
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.unifiedSocialCreditCode || customer.baseInfo?.unifiedCode || "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  实缴资金
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.paidInCapital || "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  登记机关
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.registrationAuthority || "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  所属行业
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.industry || customer.industry || "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  组织机构代码
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.organizationCode || "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  人员规模
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.staffSize ? `${businessInfo.staffSize}人` : "—"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                  法定代表人
                </div>
                <div style={{ fontSize: "13px", color: "#1f2937" }}>
                  {businessInfo.legalRepresentative || "—"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 经营范围 */}
        {businessInfo.businessScope && (() => {
          // 合并一般项目和许可项目，只取前5个主要项目
          const allScope = [
            ...(businessInfo.businessScope.general || []),
            ...(businessInfo.businessScope.licensed || [])
          ];
          const mainScope = allScope.slice(0, 5); // 只显示前5个主要经营范围
          
          return mainScope.length > 0 ? (
            <div style={{ marginTop: "24px", paddingTop: "24px", borderTop: "1px solid #e8eaed" }}>
              <h4 style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
                经营范围
              </h4>
              <div style={{ fontSize: "13px", color: "#1f2937", lineHeight: "1.6" }}>
                {mainScope.join("、")}
              </div>
            </div>
          ) : null;
        })()}
      </div>
    );
  };

  // 财报信息子Tab
  const FinancialInfoSubTab = () => {
    return (
      <div className="card-body">
        <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
          财报信息功能开发中...
        </div>
      </div>
    );
  };

  // 联系信息子Tab
  const ContactInfoSubTab = () => {
    return (
      <div className="card-body">
        <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
          联系信息功能开发中...
        </div>
      </div>
    );
  };

  // 风险提示子Tab
  const RiskWarningSubTab = () => {
    return (
      <div className="card-body">
        <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
          风险提示功能开发中...
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* 子Tab导航 */}
      <div style={{ 
        display: "flex", 
        borderBottom: "1px solid #e8eaed",
        padding: "0 8px",
        marginBottom: "0"
      }}>
        <button
          onClick={() => setActiveSubTab("business")}
          style={{
            padding: "10px 8px",
            border: "none",
            background: "none",
            cursor: "pointer",
            fontSize: "13px",
            color: activeSubTab === "business" ? "#2563eb" : "#6b7280",
            borderBottom: activeSubTab === "business" ? "2px solid #2563eb" : "2px solid transparent",
            fontWeight: activeSubTab === "business" ? "600" : "400",
            marginBottom: "-1px"
          }}
        >
          工商信息
        </button>
        <button
          onClick={() => setActiveSubTab("financial")}
          style={{
            padding: "10px 8px",
            border: "none",
            background: "none",
            cursor: "pointer",
            fontSize: "13px",
            color: activeSubTab === "financial" ? "#2563eb" : "#6b7280",
            borderBottom: activeSubTab === "financial" ? "2px solid #2563eb" : "2px solid transparent",
            fontWeight: activeSubTab === "financial" ? "600" : "400",
            marginBottom: "-1px"
          }}
        >
          财报信息
        </button>
        <button
          onClick={() => setActiveSubTab("contact")}
          style={{
            padding: "10px 8px",
            border: "none",
            background: "none",
            cursor: "pointer",
            fontSize: "13px",
            color: activeSubTab === "contact" ? "#2563eb" : "#6b7280",
            borderBottom: activeSubTab === "contact" ? "2px solid #2563eb" : "2px solid transparent",
            fontWeight: activeSubTab === "contact" ? "600" : "400",
            marginBottom: "-1px"
          }}
        >
          联系信息
        </button>
        <button
          onClick={() => setActiveSubTab("risk")}
          style={{
            padding: "10px 8px",
            border: "none",
            background: "none",
            cursor: "pointer",
            fontSize: "13px",
            color: activeSubTab === "risk" ? "#2563eb" : "#6b7280",
            borderBottom: activeSubTab === "risk" ? "2px solid #2563eb" : "2px solid transparent",
            fontWeight: activeSubTab === "risk" ? "600" : "400",
            marginBottom: "-1px"
          }}
        >
          风险提示
        </button>
      </div>

      {/* 子Tab内容 */}
      <div className="card" style={{ marginTop: "0", borderTop: "none", borderRadius: "0 0 12px 12px" }}>
        {activeSubTab === "business" && <BusinessInfoSubTab />}
        {activeSubTab === "financial" && <FinancialInfoSubTab />}
        {activeSubTab === "contact" && <ContactInfoSubTab />}
        {activeSubTab === "risk" && <RiskWarningSubTab />}
      </div>
    </div>
  );
};

// 业绩表现Tab
const PerformanceTab = ({ customer, data }) => {
  if (!data) {
    return (
      <div className="card-body" style={{ padding: "40px", textAlign: "center" }}>
        正在加载业绩数据...
      </div>
    );
  }

  // 格式化对比值显示
  const formatCompareValue = (value, compareType) => {
    if (value === "--" || value === null || value === undefined) return "--";
    const num = parseFloat(value);
    if (isNaN(num)) return value;
    const prefix = num >= 0 ? "+" : "";
    const arrow = num >= 0 ? "↑" : "↓";
    return `${prefix}${value} ${arrow}`;
  };

  // 获取对比类型文本
  const getCompareTypeText = (compareType) => {
    const map = {
      yearStart: "较年初",
      lastMonth: "较上月",
      yearOnYear: "较去年同期"
    };
    return map[compareType] || "";
  };

  // 计算存款结构饼图
  const calculateDepositStructure = () => {
    const structure = data.depositStructure || {};
    const current = structure.current || 0;
    const time = structure.time || 0;
    const notice = structure.notice || 0;
    const margin = structure.margin || 0;
    const highInterest = structure.highInterest || 0;
    const total = current + time + notice + margin + highInterest;
    if (total === 0) {
      return {
        current: 20,
        time: 20,
        notice: 20,
        margin: 20,
        highInterest: 20
      };
    }
    return {
      current: (current / total) * 100,
      time: (time / total) * 100,
      notice: (notice / total) * 100,
      margin: (margin / total) * 100,
      highInterest: (highInterest / total) * 100
    };
  };

  const depositPercentages = calculateDepositStructure();

  // 生成饼图SVG路径
  const generatePieChart = () => {
    const radius = 80;
    const centerX = 100;
    const centerY = 100;
    let currentAngle = -90; // 从顶部开始
    
    const colors = ["#ff9500", "#4fc3f7", "#9c27b0", "#26a69a", "#1976d2"];
    const segments = [
      { name: "活期存款", value: depositPercentages.current, color: colors[0] },
      { name: "定期存款", value: depositPercentages.time, color: colors[1] },
      { name: "通知存款", value: depositPercentages.notice, color: colors[2] },
      { name: "保证金存款", value: depositPercentages.margin, color: colors[3] },
      { name: "高息负债", value: depositPercentages.highInterest, color: colors[4] }
    ];
    
    const paths = segments.map((segment, index) => {
      const angle = (segment.value / 100) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      
      const x1 = centerX + radius * Math.cos((startAngle * Math.PI) / 180);
      const y1 = centerY + radius * Math.sin((startAngle * Math.PI) / 180);
      const x2 = centerX + radius * Math.cos((endAngle * Math.PI) / 180);
      const y2 = centerY + radius * Math.sin((endAngle * Math.PI) / 180);
      
      const largeArc = angle > 180 ? 1 : 0;
      
      const path = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      
      currentAngle = endAngle;
      
      const fieldMap = {
        "活期存款": "current",
        "定期存款": "time",
        "通知存款": "notice",
        "保证金存款": "margin",
        "高息负债": "highInterest"
      };
      const field = fieldMap[segment.name];
      const value = data.depositStructure && data.depositStructure[field] ? 
        `${parseFloat(data.depositStructure[field]).toFixed(2)} 万元` : "0.00 万元";
      return { path, color: segment.color, name: segment.name, value };
    });
    
    return paths;
  };

  const piePaths = generatePieChart();

  // 生成趋势图数据
  const generateTrendChart = () => {
    const trends = data.monthlyTrends || [];
    const maxValue = Math.max(...trends.map(t => Math.max(parseFloat(t.balance), parseFloat(t.daily))), 0.1);
    const chartHeight = 200;
    const chartWidth = 100; // 使用百分比
    const padding = 40;
    
    return {
      trends,
      maxValue,
      chartHeight,
      chartWidth,
      padding
    };
  };

  const chartData = generateTrendChart();

  return (
    <div className="card-body">
      {/* 9个KPI卡片 */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(3, 1fr)", 
        gap: "16px",
        marginBottom: "24px"
      }}>
        {data.kpis && data.kpis.map((kpi, index) => (
          <div key={index} style={{
            border: "1px solid #e8eaed",
            borderRadius: "8px",
            padding: "16px",
            backgroundColor: "#ffffff"
          }}>
            <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
              {kpi.name}
            </div>
            <div style={{ fontSize: "18px", fontWeight: "600", color: "#1f2937", marginBottom: "8px" }}>
              {kpi.value}
            </div>
            <div style={{ fontSize: "11px", color: "#9ca3af", marginBottom: "4px" }}>
              {kpi.date}
            </div>
            <div style={{ fontSize: "11px", color: "#6b7280", display: "flex", gap: "12px", flexWrap: "wrap" }}>
              {kpi.compareValue && (
                <span>
                  {getCompareTypeText(kpi.compareType)}: {formatCompareValue(kpi.compareValue, kpi.compareType)}
                </span>
              )}
              {kpi.compareValue2 && (
                <span>
                  {getCompareTypeText(kpi.compareType2)}: {formatCompareValue(kpi.compareValue2, kpi.compareType2)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 底部图表区域 */}
      <div style={{ display: "flex", gap: "24px" }}>
        {/* 左侧：存款结构饼图 */}
        <div style={{ flex: 1, border: "1px solid #e8eaed", borderRadius: "8px", padding: "16px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
            人民币企业存款结构
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "16px" }}>
            {new Date().toISOString().split("T")[0]} · 万元
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <div style={{ flex: "0 0 200px" }}>
              <svg width="200" height="200" viewBox="0 0 200 200">
                {piePaths.map((item, index) => (
                  <path
                    key={index}
                    d={item.path}
                    fill={item.color}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                ))}
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              {piePaths.map((item, index) => (
                <div key={index} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                  <div style={{ 
                    width: "12px", 
                    height: "12px", 
                    backgroundColor: item.color, 
                    borderRadius: "2px" 
                  }}></div>
                  <div style={{ fontSize: "12px", color: "#6b7280", minWidth: "100px" }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: "12px", color: "#1f2937", fontWeight: "500" }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 右侧：13个月趋势图 */}
        <div style={{ flex: 1, border: "1px solid #e8eaed", borderRadius: "8px", padding: "16px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
            近13个月人民币企业存款规模
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "16px" }}>
            万元
          </div>
          <div style={{ position: "relative", height: "220px", width: "100%" }}>
            <svg width="100%" height="220" viewBox="0 0 700 220" preserveAspectRatio="xMidYMid meet" style={{ overflow: "visible" }}>
              {/* Y轴刻度 */}
              {[0, 0.02, 0.04, 0.06, 0.08, 0.1].map((val, i) => {
                const yPos = chartData.chartHeight - (val / chartData.maxValue) * (chartData.chartHeight - 40);
                return (
                  <g key={i}>
                    <line
                      x1={chartData.padding}
                      y1={yPos}
                      x2={700 - chartData.padding}
                      y2={yPos}
                      stroke="#e8eaed"
                      strokeWidth="1"
                      strokeDasharray="2,2"
                    />
                    <text
                      x={chartData.padding - 10}
                      y={yPos + 4}
                      fontSize="10"
                      fill="#6b7280"
                      textAnchor="end"
                    >
                      {val.toFixed(2)}
                    </text>
                  </g>
                );
              })}
              
              {/* 柱状图（余额） */}
              {chartData.trends.map((trend, index) => {
                const availableWidth = 700 - chartData.padding * 2;
                const x = chartData.padding + (index * availableWidth / (chartData.trends.length - 1));
                const barWidth = availableWidth / chartData.trends.length * 0.6;
                const barHeight = (parseFloat(trend.balance) / chartData.maxValue) * (chartData.chartHeight - 40);
                return (
                  <rect
                    key={`bar-${index}`}
                    x={x - barWidth / 2}
                    y={chartData.chartHeight - barHeight}
                    width={barWidth}
                    height={barHeight}
                    fill="#2563eb"
                    opacity="0.7"
                  />
                );
              })}
              
              {/* 折线图（日均） */}
              {chartData.trends.length > 1 && (
                <polyline
                  points={chartData.trends.map((trend, index) => {
                    const availableWidth = 700 - chartData.padding * 2;
                    const x = chartData.padding + (index * availableWidth / (chartData.trends.length - 1));
                    const y = chartData.chartHeight - (parseFloat(trend.daily) / chartData.maxValue) * (chartData.chartHeight - 40);
                    return `${x},${y}`;
                  }).join(" ")}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2"
                />
              )}
              
              {/* X轴标签 */}
              {chartData.trends.map((trend, index) => {
                const availableWidth = 700 - chartData.padding * 2;
                const x = chartData.padding + (index * availableWidth / (chartData.trends.length - 1));
                return (
                  <text
                    key={`label-${index}`}
                    x={x}
                    y={chartData.chartHeight + 20}
                    fontSize="9"
                    fill="#6b7280"
                    textAnchor="middle"
                    transform={`rotate(-45 ${x} ${chartData.chartHeight + 20})`}
                  >
                    {trend.month}
                  </text>
                );
              })}
            </svg>
            
            {/* 图例 */}
            <div style={{ position: "absolute", bottom: "0", right: "16px", display: "flex", gap: "16px", fontSize: "11px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "12px", height: "12px", backgroundColor: "#2563eb", opacity: "0.7" }}></div>
                <span style={{ color: "#6b7280" }}>余额</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "12px", height: "2px", backgroundColor: "#10b981" }}></div>
                <span style={{ color: "#6b7280" }}>日均</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 客户旅程Tab
const JourneyTab = ({ customer, data }) => {
  if (!data) {
    return (
      <div className="card-body" style={{ padding: "40px", textAlign: "center" }}>
        正在加载旅程数据...
      </div>
    );
  }

  // 行内交互内容
  const InteractionContent = () => {
    const businessContacts = data.businessContacts || [];
    const milestones = data.milestones || [];
    const visitHistory = data.visitHistory || [];

    // 按日期排序（最新的在前）
    const sortedContacts = [...businessContacts].sort((a, b) => new Date(b.date) - new Date(a.date));
    const sortedMilestones = [...milestones].sort((a, b) => new Date(b.date) - new Date(a.date));
    const sortedVisits = [...visitHistory].sort((a, b) => new Date(b.date) - new Date(a.date));

    // 检查是否超过半年未联系
    const lastContactDate = visitHistory.length > 0 
      ? new Date(visitHistory[0].date)
      : null;
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const isInactive = lastContactDate && lastContactDate < sixMonthsAgo;

    // 格式化日期显示
    const formatDate = (dateStr) => {
      const date = new Date(dateStr);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };

    const formatTime = (timeStr) => {
      return timeStr || "00:00";
    };

    // 获取业务接触事件类型样式
    const getContactStyle = (type) => {
      const styles = {
        "客户接触": { icon: "👋", color: "#2563eb", bgColor: "#eff6ff" },
        "开展营销": { icon: "📢", color: "#10b981", bgColor: "#f0fdf4" },
        "开户": { icon: "🏦", color: "#9333ea", bgColor: "#faf5ff" },
        "签约产品": { icon: "📝", color: "#f59e0b", bgColor: "#fffbeb" },
        "授信审批": { icon: "💰", color: "#ef4444", bgColor: "#fef2f2" },
        "大额转入": { icon: "⬇️", color: "#10b981", bgColor: "#f0fdf4" },
        "大额转出": { icon: "⬆️", color: "#f59e0b", bgColor: "#fffbeb" },
        "产品变动": { icon: "🔄", color: "#8b5cf6", bgColor: "#faf5ff" }
      };
      return styles[type] || { icon: "📌", color: "#6b7280", bgColor: "#f3f4f6" };
    };

    return (
      <div className="card-body">
        {/* 业务接触模块 */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
            业务接触
          </div>
          
          {sortedContacts.length === 0 ? (
            <div style={{ padding: "40px 0", textAlign: "center", color: "#9ca3af" }}>
              暂无业务接触记录
            </div>
          ) : (
            <div style={{ 
              position: "relative", 
              paddingTop: "40px",
              paddingBottom: "10px",
              overflowX: "auto",
              overflowY: "visible",
              WebkitOverflowScrolling: "touch"
            }}>
              {/* 事件列表 */}
              <div style={{ 
                display: "flex", 
                gap: "16px",
                minWidth: `${Math.max(600, sortedContacts.length * 160)}px`,
                paddingLeft: "10px",
                paddingRight: "10px",
                position: "relative"
              }}>
                {/* 水平时间线 */}
                <div style={{
                  position: "absolute",
                  top: "38px",
                  left: "10px",
                  right: "10px",
                  height: "2px",
                  backgroundColor: "#e5e7eb",
                  zIndex: 0
                }}></div>

                {sortedContacts.map((contact, index) => {
                  // 判断是否需要显示年份标签
                  const showYearLabel = index === 0 || 
                    new Date(contact.date).getFullYear() !== new Date(sortedContacts[index - 1].date).getFullYear();
                  const year = new Date(contact.date).getFullYear();
                  const contactStyle = getContactStyle(contact.type);
                  
                  return (
                    <div key={index} style={{
                      position: "relative",
                      flexShrink: 0,
                      width: "160px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center"
                    }}>
                      {/* 年份标签 */}
                      {showYearLabel && (
                        <div style={{
                          marginBottom: "4px",
                          backgroundColor: "#9333ea",
                          color: "#ffffff",
                          padding: "3px 10px",
                          borderRadius: "12px",
                          fontSize: "10px",
                          fontWeight: "500",
                          whiteSpace: "nowrap"
                        }}>
                          {year}
                        </div>
                      )}

                      {/* 日期时间 */}
                      <div style={{
                        marginBottom: "6px",
                        fontSize: "11px",
                        color: "#6b7280",
                        whiteSpace: "nowrap",
                        fontWeight: "500"
                      }}>
                        {formatDate(contact.date)}
                      </div>

                      {/* 时间点标记 */}
                      <div style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        backgroundColor: contactStyle.color,
                        border: "2px solid #ffffff",
                        boxShadow: `0 0 0 2px ${contactStyle.color}`,
                        zIndex: 1,
                        marginBottom: "8px"
                      }}></div>

                      {/* 事件卡片 */}
                      <div style={{
                        width: "100%",
                        backgroundColor: "#ffffff",
                        border: "1px solid #e8eaed",
                        borderRadius: "8px",
                        padding: "10px",
                        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)"
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
                          <span style={{ fontSize: "14px" }}>{contactStyle.icon}</span>
                          <div style={{ 
                            fontSize: "11px", 
                            fontWeight: "500", 
                            color: contactStyle.color,
                            backgroundColor: contactStyle.bgColor,
                            padding: "2px 8px",
                            borderRadius: "4px"
                          }}>
                            {contact.type}
                          </div>
                        </div>
                        <div style={{ fontSize: "12px", fontWeight: "500", color: "#1f2937", marginBottom: "4px" }}>
                          {contact.title}
                        </div>
                        <div style={{ fontSize: "11px", color: "#6b7280", lineHeight: "1.4" }}>
                          {contact.description}
                        </div>
                        {contact.amount && (
                          <div style={{ fontSize: "10px", color: "#9ca3af", marginTop: "4px" }}>
                            金额: {contact.amount}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 客户大事记模块 */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
            客户大事记
          </div>
          
          {sortedMilestones.length === 0 ? (
            <div style={{ padding: "40px 0", textAlign: "center", color: "#9ca3af" }}>
              暂无大事记信息
            </div>
          ) : (
            <div style={{ 
              position: "relative", 
              paddingTop: "40px",
              paddingBottom: "10px",
              overflowX: "auto",
              overflowY: "visible",
              WebkitOverflowScrolling: "touch"
            }}>
              {/* 事件列表 */}
              <div style={{ 
                display: "flex", 
                gap: "16px",
                minWidth: `${Math.max(600, sortedMilestones.length * 160)}px`,
                paddingLeft: "10px",
                paddingRight: "10px",
                position: "relative"
              }}>
                {/* 水平时间线 */}
                <div style={{
                  position: "absolute",
                  top: "38px",
                  left: "10px",
                  right: "10px",
                  height: "2px",
                  backgroundColor: "#e5e7eb",
                  zIndex: 0
                }}></div>

                {sortedMilestones.map((milestone, index) => {
                  // 判断是否需要显示年份标签
                  const showYearLabel = index === 0 || 
                    new Date(milestone.date).getFullYear() !== new Date(sortedMilestones[index - 1].date).getFullYear();
                  const year = new Date(milestone.date).getFullYear();
                  
                  // 获取事件类型样式
                  const getEventStyle = (type) => {
                    const styles = {
                      "企业成立": { icon: "🏢", color: "#9333ea", bgColor: "#f3e8ff" },
                      "业务合作": { icon: "🤝", color: "#2563eb", bgColor: "#eff6ff" },
                      "融资": { icon: "💰", color: "#10b981", bgColor: "#f0fdf4" },
                      "技术突破": { icon: "🔬", color: "#f59e0b", bgColor: "#fffbeb" },
                      "上市": { icon: "📈", color: "#ef4444", bgColor: "#fef2f2" },
                      "资质获得": { icon: "🏆", color: "#8b5cf6", bgColor: "#faf5ff" },
                      "荣誉": { icon: "⭐", color: "#ec4899", bgColor: "#fdf2f8" }
                    };
                    return styles[type] || { icon: "📌", color: "#6b7280", bgColor: "#f3f4f6" };
                  };
                  
                  const eventStyle = getEventStyle(milestone.type);
                  
                  return (
                    <div key={index} style={{
                      position: "relative",
                      flexShrink: 0,
                      width: "160px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center"
                    }}>
                      {/* 年份标签 */}
                      {showYearLabel && (
                        <div style={{
                          marginBottom: "4px",
                          backgroundColor: "#9333ea",
                          color: "#ffffff",
                          padding: "3px 10px",
                          borderRadius: "12px",
                          fontSize: "10px",
                          fontWeight: "500",
                          whiteSpace: "nowrap"
                        }}>
                          {year}
                        </div>
                      )}

                      {/* 日期时间 */}
                      <div style={{
                        marginBottom: "6px",
                        fontSize: "11px",
                        color: "#6b7280",
                        whiteSpace: "nowrap",
                        fontWeight: "500"
                      }}>
                        {formatDate(milestone.date)}
                      </div>

                      {/* 时间点标记 */}
                      <div style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        backgroundColor: eventStyle.color,
                        border: "2px solid #ffffff",
                        boxShadow: `0 0 0 2px ${eventStyle.color}`,
                        zIndex: 1,
                        marginBottom: "8px"
                      }}></div>

                      {/* 事件卡片 */}
                      <div style={{
                        width: "100%",
                        backgroundColor: "#ffffff",
                        border: "1px solid #e8eaed",
                        borderRadius: "8px",
                        padding: "10px",
                        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)"
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
                          <span style={{ fontSize: "14px" }}>{eventStyle.icon}</span>
                          <div style={{ 
                            fontSize: "11px", 
                            fontWeight: "500", 
                            color: eventStyle.color,
                            backgroundColor: eventStyle.bgColor,
                            padding: "2px 8px",
                            borderRadius: "4px"
                          }}>
                            {milestone.type}
                          </div>
                        </div>
                        <div style={{ fontSize: "12px", fontWeight: "500", color: "#1f2937", marginBottom: "4px" }}>
                          {milestone.title}
                        </div>
                        <div style={{ fontSize: "11px", color: "#6b7280", lineHeight: "1.4" }}>
                          {milestone.description}
                        </div>
                        {milestone.amount && (
                          <div style={{ fontSize: "10px", color: "#9ca3af", marginTop: "4px" }}>
                            金额: {milestone.amount} | 投资方: {milestone.investor}
                          </div>
                        )}
                        {milestone.market && (
                          <div style={{ fontSize: "10px", color: "#9ca3af", marginTop: "4px" }}>
                            上市市场: {milestone.market}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 拜访轨迹模块 */}
        <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
          拜访轨迹
        </div>
        {isInactive && (
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "8px", 
            marginBottom: "16px",
            padding: "8px 12px",
            backgroundColor: "#fef2f2",
            borderRadius: "6px",
            border: "1px solid #fecaca"
          }}>
            <span style={{ color: "#ef4444", fontSize: "16px" }}>⚠</span>
            <span style={{ fontSize: "12px", color: "#991b1b" }}>
              超过半年未与客户联系
            </span>
          </div>
        )}

        {/* 横向时间轴 */}
        <div style={{ 
          position: "relative", 
          paddingTop: "40px",
          paddingBottom: "10px",
          overflowX: "auto",
          overflowY: "visible",
          WebkitOverflowScrolling: "touch"
        }}>
          {/* 事件列表 */}
          <div style={{ 
            display: "flex", 
            gap: "16px",
            minWidth: `${Math.max(600, sortedVisits.length * 160)}px`,
            paddingLeft: "10px",
            paddingRight: "10px",
            position: "relative"
          }}>
            {/* 水平时间线 */}
            <div style={{
              position: "absolute",
              top: "38px",
              left: "10px",
              right: "10px",
              height: "2px",
              backgroundColor: "#e5e7eb",
              zIndex: 0
            }}></div>

            {sortedVisits.map((visit, index) => {
              // 判断是否需要显示年份标签
              const showYearLabel = index === 0 || 
                new Date(visit.date).getFullYear() !== new Date(sortedVisits[index - 1].date).getFullYear();
              const year = new Date(visit.date).getFullYear();
              
              return (
                <div key={index} style={{
                  position: "relative",
                  flexShrink: 0,
                  width: "160px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center"
                }}>
                  {/* 年份标签 */}
                  {showYearLabel && (
                    <div style={{
                      marginBottom: "4px",
                      backgroundColor: "#9333ea",
                      color: "#ffffff",
                      padding: "3px 10px",
                      borderRadius: "12px",
                      fontSize: "10px",
                      fontWeight: "500",
                      whiteSpace: "nowrap"
                    }}>
                      {year}
                    </div>
                  )}

                  {/* 日期时间 */}
                  <div style={{
                    marginBottom: "6px",
                    fontSize: "11px",
                    color: "#6b7280",
                    whiteSpace: "nowrap",
                    fontWeight: "500"
                  }}>
                    {formatDate(visit.date)}
                  </div>

                  {/* 时间点标记 */}
                  <div style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    backgroundColor: "#2563eb",
                    border: "2px solid #ffffff",
                    boxShadow: "0 0 0 2px #2563eb",
                    zIndex: 1,
                    marginBottom: "8px"
                  }}></div>

                  {/* 事件卡片 */}
                  <div style={{
                    width: "100%",
                    backgroundColor: "#ffffff",
                    border: "1px solid #e8eaed",
                    borderRadius: "8px",
                    padding: "10px",
                    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                      <div style={{ fontSize: "12px", fontWeight: "500", color: "#1f2937" }}>
                        {visit.type}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "3px", fontSize: "10px", color: "#6b7280" }}>
                        <span>🕐</span>
                        <span>{formatTime(visit.time)}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "4px", marginBottom: "8px", fontSize: "11px", color: "#6b7280", lineHeight: "1.4" }}>
                      <span style={{ marginTop: "2px" }}>📍</span>
                      <span style={{ 
                        overflow: "hidden", 
                        textOverflow: "ellipsis", 
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical"
                      }}>
                        {visit.location}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      {visit.hasSummary ? (
                        <button style={{
                          padding: "3px 10px",
                          fontSize: "10px",
                          color: "#2563eb",
                          backgroundColor: "#eff6ff",
                          border: "1px solid #bfdbfe",
                          borderRadius: "4px",
                          cursor: "pointer"
                        }}>
                          查看
                        </button>
                      ) : (
                        <span style={{ fontSize: "10px", color: "#9ca3af" }}>
                          未填写纪要
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // 客户大事记子Tab
  const MilestonesSubTab = ({ customer, data }) => {
    const milestones = data?.milestones || [];
    
    // 按年份分组
    const groupedByYear = {};
    milestones.forEach(milestone => {
      const year = new Date(milestone.date).getFullYear();
      if (!groupedByYear[year]) {
        groupedByYear[year] = [];
      }
      groupedByYear[year].push(milestone);
    });
    
    // 格式化日期显示
    const formatDate = (dateStr) => {
      const date = new Date(dateStr);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };
    
    // 获取事件类型图标和颜色
    const getEventStyle = (type) => {
      const styles = {
        "企业成立": { icon: "🏢", color: "#9333ea", bgColor: "#f3e8ff" },
        "业务合作": { icon: "🤝", color: "#2563eb", bgColor: "#eff6ff" },
        "融资": { icon: "💰", color: "#10b981", bgColor: "#f0fdf4" },
        "技术突破": { icon: "🔬", color: "#f59e0b", bgColor: "#fffbeb" },
        "上市": { icon: "📈", color: "#ef4444", bgColor: "#fef2f2" },
        "资质获得": { icon: "🏆", color: "#8b5cf6", bgColor: "#faf5ff" },
        "荣誉": { icon: "⭐", color: "#ec4899", bgColor: "#fdf2f8" }
      };
      return styles[type] || { icon: "📌", color: "#6b7280", bgColor: "#f3f4f6" };
    };
    
    return (
      <div className="card-body">
        <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "24px", color: "#1f2937" }}>
          客户大事记
        </div>
        
        {milestones.length === 0 ? (
          <div style={{ padding: "60px 0", textAlign: "center", color: "#9ca3af" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px", opacity: "0.3" }}>📅</div>
            <div style={{ fontSize: "13px" }}>暂无大事记信息</div>
          </div>
        ) : (
          <div style={{ position: "relative", paddingLeft: "120px" }}>
            {/* 垂直时间线 */}
            <div style={{
              position: "absolute",
              left: "95px",
              top: "0",
              bottom: "0",
              width: "2px",
              backgroundColor: "#e5e7eb"
            }}></div>

            {Object.keys(groupedByYear).sort((a, b) => b - a).map((year, yearIndex) => (
              <div key={year}>
                {/* 年份标签 */}
                <div style={{
                  position: "relative",
                  marginBottom: "16px",
                  marginTop: yearIndex > 0 ? "24px" : "0"
                }}>
                  <div style={{
                    position: "absolute",
                    left: "-120px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    backgroundColor: "#9333ea",
                    color: "#ffffff",
                    padding: "4px 12px",
                    borderRadius: "12px",
                    fontSize: "11px",
                    fontWeight: "500",
                    whiteSpace: "nowrap"
                  }}>
                    {year}
                  </div>
                </div>

                {/* 该年份的事件 */}
                {groupedByYear[year].map((milestone, index) => {
                  const eventStyle = getEventStyle(milestone.type);
                  return (
                    <div key={index} style={{
                      position: "relative",
                      marginBottom: "24px"
                    }}>
                      {/* 日期时间 */}
                      <div style={{
                        position: "absolute",
                        left: "-120px",
                        top: "8px",
                        fontSize: "12px",
                        color: "#6b7280",
                        width: "60px",
                        textAlign: "right"
                      }}>
                        {formatDate(milestone.date)}
                      </div>

                      {/* 时间点标记 */}
                      <div style={{
                        position: "absolute",
                        left: "-30px",
                        top: "8px",
                        width: "16px",
                        height: "16px",
                        borderRadius: "50%",
                        backgroundColor: eventStyle.color,
                        border: "3px solid #ffffff",
                        boxShadow: "0 0 0 2px " + eventStyle.color,
                        zIndex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "10px"
                      }}>
                        {eventStyle.icon}
                      </div>

                      {/* 事件卡片 */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e8eaed",
                        borderRadius: "8px",
                        padding: "16px",
                        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
                        marginLeft: "20px"
                      }}>
                        <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                          {/* 事件类型标签 */}
                          <div style={{
                            backgroundColor: eventStyle.bgColor,
                            color: eventStyle.color,
                            padding: "4px 10px",
                            borderRadius: "4px",
                            fontSize: "11px",
                            fontWeight: "500",
                            whiteSpace: "nowrap"
                          }}>
                            {milestone.type}
                          </div>
                          
                          {/* 事件内容 */}
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: "14px", fontWeight: "600", color: "#1f2937", marginBottom: "6px" }}>
                              {milestone.title}
                            </div>
                            <div style={{ fontSize: "12px", color: "#6b7280", lineHeight: "1.6" }}>
                              {milestone.description}
                            </div>
                            {milestone.amount && (
                              <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "4px" }}>
                                融资金额: {milestone.amount} | 投资方: {milestone.investor}
                              </div>
                            )}
                            {milestone.market && (
                              <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "4px" }}>
                                上市市场: {milestone.market}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return <InteractionContent />;
};

// 科创画像Tab
const SciTechTab = ({ customer, data }) => {
  const [subTab, setSubTab] = useState("qualification"); // qualification, fiveForce, smeScore

  return (
    <div>
      {/* 子Tab导航 */}
      <div style={{ 
        display: "flex", 
        borderBottom: "1px solid #e8eaed",
        padding: "0 8px",
        marginBottom: "16px"
      }}>
        <button
          className={`tab-button ${subTab === "qualification" ? "active" : ""}`}
          onClick={() => setSubTab("qualification")}
          style={{
            padding: "10px 8px",
            border: "none",
            background: "none",
            cursor: "pointer",
            fontSize: "12px",
            color: subTab === "qualification" ? "#2563eb" : "#6b7280",
            borderBottom: subTab === "qualification" ? "2px solid #2563eb" : "2px solid transparent",
            fontWeight: subTab === "qualification" ? "600" : "400",
            marginBottom: "-1px"
          }}
        >
          资质详情
        </button>
        <button
          className={`tab-button ${subTab === "fiveForce" ? "active" : ""}`}
          onClick={() => setSubTab("fiveForce")}
          style={{
            padding: "10px 8px",
            border: "none",
            background: "none",
            cursor: "pointer",
            fontSize: "12px",
            color: subTab === "fiveForce" ? "#2563eb" : "#6b7280",
            borderBottom: subTab === "fiveForce" ? "2px solid #2563eb" : "2px solid transparent",
            fontWeight: subTab === "fiveForce" ? "600" : "400",
            marginBottom: "-1px"
          }}
        >
          五力评分
        </button>
        <button
          className={`tab-button ${subTab === "smeScore" ? "active" : ""}`}
          onClick={() => setSubTab("smeScore")}
          style={{
            padding: "10px 8px",
            border: "none",
            background: "none",
            cursor: "pointer",
            fontSize: "12px",
            color: subTab === "smeScore" ? "#2563eb" : "#6b7280",
            borderBottom: subTab === "smeScore" ? "2px solid #2563eb" : "2px solid transparent",
            fontWeight: subTab === "smeScore" ? "600" : "400",
            marginBottom: "-1px"
          }}
        >
          中小企业评分
        </button>
      </div>

      {/* 子Tab内容 */}
      <div className="card-body">
        {subTab === "qualification" && (
          <QualificationSubTab customer={customer} data={data} />
        )}
        {subTab === "fiveForce" && (
          <FiveForceSubTab customer={customer} data={data} />
        )}
        {subTab === "smeScore" && (
          <SmeScoreSubTab customer={customer} data={data} />
        )}
      </div>
    </div>
  );
};

// 资质详情子Tab
const QualificationSubTab = ({ customer, data }) => {
  const qualificationData = data?.qualificationDetails || {};
  const qualifications = qualificationData.qualifications || [];
  const financingInfo = qualificationData.financingInfo || [];
  const honorRoll = qualificationData.honorRoll || [];

  // 计算有效资质数量
  const validCount = qualifications.filter(q => q.status === "有效").length;
  const totalCount = qualifications.length;

  return (
    <div>
      {/* 科技资质 */}
      <div style={{ marginBottom: "32px" }}>
        <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "12px", color: "#1f2937" }}>
          科技资质
        </div>
        <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "16px", lineHeight: "1.6" }}>
          该企业成立以来,累计获得{totalCount}个科技资质,其中{validCount}个当前有效 国家级科技型中小企业官方有效期至公告年12月31日,一般认为次年新公布前始终有效。
        </div>
        {qualifications.length > 0 ? (
          <div className="table" style={{ fontSize: "12px" }}>
            <div className="table-header" style={{ backgroundColor: "#f0f4f8" }}>
              <div style={{ minWidth: "50px" }}>序号</div>
              <div style={{ minWidth: "150px" }}>资质名称</div>
              <div style={{ minWidth: "100px" }}>级别</div>
              <div style={{ minWidth: "200px" }}>发布机构</div>
              <div style={{ minWidth: "120px" }}>公布日期</div>
              <div style={{ minWidth: "150px" }}>预计复审/失效日</div>
              <div style={{ minWidth: "80px" }}>状态</div>
            </div>
            {qualifications.map((qual, index) => (
              <div key={index} className="table-row">
                <div>{index + 1}</div>
                <div>{qual.name}</div>
                <div>{qual.level}</div>
                <div>{qual.issuingAuthority}</div>
                <div>{qual.announcementDate}</div>
                <div>{qual.expirationDate || "—"}</div>
                <div>
                  <span style={{ 
                    color: qual.status === "有效" ? "#10b981" : "#ef4444",
                    fontWeight: "500"
                  }}>
                    {qual.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: "40px 0", textAlign: "center", color: "#9ca3af" }}>
            暂无科技资质信息
          </div>
        )}
      </div>

      {/* 企业融资信息 */}
      <div style={{ marginBottom: "32px" }}>
        <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "12px", color: "#1f2937" }}>
          企业融资信息
        </div>
        <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "16px", lineHeight: "1.6" }}>
          该企业成立以来,累计公开融资{financingInfo.length}次,最近一次公开融资时间{financingInfo.length > 0 ? financingInfo[0].disclosureDate : "—"}。
        </div>
        {financingInfo.length > 0 ? (
          <div className="table" style={{ fontSize: "12px" }}>
            <div className="table-header" style={{ backgroundColor: "#f0f4f8" }}>
              <div style={{ minWidth: "50px" }}>序号</div>
              <div style={{ minWidth: "120px" }}>披露日期</div>
              <div style={{ minWidth: "100px" }}>融资轮次</div>
              <div style={{ minWidth: "120px" }}>融资金额</div>
              <div style={{ minWidth: "150px" }}>投资方</div>
              <div style={{ minWidth: "80px" }}>比例</div>
              <div style={{ minWidth: "120px" }}>估值</div>
              <div style={{ minWidth: "150px" }}>新闻来源</div>
            </div>
            {financingInfo.map((item, index) => (
              <div key={index} className="table-row">
                <div>{index + 1}</div>
                <div>{item.disclosureDate}</div>
                <div>{item.round}</div>
                <div>{item.amount}</div>
                <div>{item.investor}</div>
                <div>{item.proportion || "—"}</div>
                <div>{item.valuation || "—"}</div>
                <div>{item.source || "—"}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ 
            padding: "60px 0", 
            textAlign: "center", 
            color: "#9ca3af",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px"
          }}>
            <div style={{ fontSize: "48px", opacity: "0.3" }}>📄</div>
            <div style={{ fontSize: "12px" }}>无数据</div>
          </div>
        )}
      </div>

      {/* 企业荣誉榜单 */}
      <div>
        <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "12px", color: "#1f2937" }}>
          企业荣誉榜单
        </div>
        <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "16px", lineHeight: "1.6" }}>
          展示企业荣誉榜单明细,包括名称、类型、排名、日期等
        </div>
        {honorRoll.length > 0 ? (
          <div className="table" style={{ fontSize: "12px" }}>
            <div className="table-header" style={{ backgroundColor: "#f0f4f8" }}>
              <div style={{ minWidth: "50px" }}>序号</div>
              <div style={{ minWidth: "150px" }}>榜单名称</div>
              <div style={{ minWidth: "100px" }}>榜单类型</div>
              <div style={{ minWidth: "150px" }}>来源</div>
              <div style={{ minWidth: "100px" }}>榜内位置</div>
              <div style={{ minWidth: "150px" }}>榜内名称</div>
              <div style={{ minWidth: "120px" }}>发布日期</div>
            </div>
            {honorRoll.map((item, index) => (
              <div key={index} className="table-row">
                <div>{index + 1}</div>
                <div>{item.rollName}</div>
                <div>{item.rollType}</div>
                <div>{item.source}</div>
                <div>{item.position || "—"}</div>
                <div>{item.nameOnRoll}</div>
                <div>{item.releaseDate}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: "40px 0", textAlign: "center", color: "#9ca3af" }}>
            暂无荣誉榜单信息
          </div>
        )}
      </div>
    </div>
  );
};

// 五力评分子Tab
const FiveForceSubTab = ({ customer, data }) => {
  if (!data || !data.fiveForce) {
    return (
      <div style={{ padding: "40px 0", textAlign: "center", color: "#9ca3af" }}>
        正在加载五力评分数据...
      </div>
    );
  }

  const fiveForce = data.fiveForce;
  const techStrengthScore = fiveForce.techStrengthScore || 60.91;
  const dimensions = fiveForce.fiveDimensions || {};
  const industryAverages = fiveForce.industryAverages || {};
  const strategicIndustry = fiveForce.strategicIndustry || {};
  const coreTechArea = fiveForce.coreTechArea || {};
  const trendData = fiveForce.trendData || [];

  // 判断哪些维度高于行业平均
  const aboveAverageDimensions = [];
  if (dimensions.innovationAchievement > industryAverages.innovationAchievement) aboveAverageDimensions.push("科创成果力");
  if (dimensions.talentDevelopment > industryAverages.talentDevelopment) aboveAverageDimensions.push("人才建设力");
  if (dimensions.innovationTransformation > industryAverages.innovationTransformation) aboveAverageDimensions.push("创新转化力");
  if (dimensions.sustainableGrowth > industryAverages.sustainableGrowth) aboveAverageDimensions.push("持续增长力");
  if (dimensions.patentQuality > industryAverages.patentQuality) aboveAverageDimensions.push("专利质量力");

  // 生成雷达图数据
  const radarDimensions = [
    { name: "科创成果力", value: dimensions.innovationAchievement || 0, avg: industryAverages.innovationAchievement || 0 },
    { name: "人才建设力", value: dimensions.talentDevelopment || 0, avg: industryAverages.talentDevelopment || 0 },
    { name: "创新转化力", value: dimensions.innovationTransformation || 0, avg: industryAverages.innovationTransformation || 0 },
    { name: "持续增长力", value: dimensions.sustainableGrowth || 0, avg: industryAverages.sustainableGrowth || 0 },
    { name: "专利质量力", value: dimensions.patentQuality || 0, avg: industryAverages.patentQuality || 0 }
  ];

  // 生成雷达图SVG路径
  const generateRadarChart = () => {
    const centerX = 150;
    const centerY = 150;
    const radius = 100;
    const angleStep = (2 * Math.PI) / radarDimensions.length;

    const companyPoints = radarDimensions.map((dim, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const value = (dim.value / 100) * radius;
      return {
        x: centerX + value * Math.cos(angle),
        y: centerY + value * Math.sin(angle)
      };
    });

    const avgPoints = radarDimensions.map((dim, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const value = (dim.avg / 100) * radius;
      return {
        x: centerX + value * Math.cos(angle),
        y: centerY + value * Math.sin(angle)
      };
    });

    const companyPath = `M ${companyPoints.map(p => `${p.x},${p.y}`).join(" L ")} Z`;
    const avgPath = `M ${avgPoints.map(p => `${p.x},${p.y}`).join(" L ")} Z`;

    return { companyPath, avgPath, companyPoints, avgPoints };
  };

  const radarChart = generateRadarChart();

  return (
    <div className="card-body">
      {/* 顶部总结文字 */}
      <div style={{ fontSize: "13px", color: "#1f2937", marginBottom: "24px", lineHeight: "1.6" }}>
        该企业科技力评分为{techStrengthScore}分，在{aboveAverageDimensions.join("、")}等方面高于行业平均值。
      </div>

      {/* 上半部分：三个面板 */}
      <div style={{ display: "flex", gap: "16px", marginBottom: "32px" }}>
        {/* 左侧：战略性新兴产业 */}
        <div style={{ flex: 1, border: "1px solid #e8eaed", borderRadius: "8px", padding: "16px" }}>
          <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "12px", color: "#1f2937" }}>
            战略性新兴产业
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "12px" }}>
            {strategicIndustry.category || "高端装备制造产业 > 航空装备产业"}
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "8px" }}>
            上海市排名: {strategicIndustry.cityRank || 1021} / {strategicIndustry.cityTotal || 1836}
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "16px" }}>
            全国排名: {strategicIndustry.nationalRank || 20163} / {strategicIndustry.nationalTotal || 44470}
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
            企业科技力评分: {techStrengthScore}分
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "12px" }}>
            上海市同行业平均: {strategicIndustry.cityAverage || 61.6}分
          </div>
          {/* 进度条 */}
          <div style={{ position: "relative", height: "20px", backgroundColor: "#f3f4f6", borderRadius: "4px", overflow: "hidden" }}>
            <div style={{ 
              position: "absolute",
              left: `${techStrengthScore}%`,
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "0",
              height: "0",
              borderLeft: "6px solid transparent",
              borderRight: "6px solid transparent",
              borderBottom: "12px solid #10b981"
            }}></div>
            <div style={{ 
              width: "100%", 
              height: "100%",
              background: "linear-gradient(to right, #e5e7eb 0%, #e5e7eb 100%)"
            }}></div>
          </div>
        </div>

        {/* 中间：核心技术领域 */}
        <div style={{ flex: 1, border: "1px solid #e8eaed", borderRadius: "8px", padding: "16px" }}>
          <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "12px", color: "#1f2937" }}>
            核心技术领域
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "12px", lineHeight: "1.4" }}>
            {coreTechArea.category || "作业; 运输 > 飞行器; 航空; 宇宙航行 > 用于与飞机配合..."}
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "8px" }}>
            上海市排名: {coreTechArea.cityRank || 2} / {coreTechArea.cityTotal || 8}
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "16px" }}>
            全国排名: {coreTechArea.nationalRank || 13} / {coreTechArea.nationalTotal || 77}
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>
            企业科技力评分: {techStrengthScore}分
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "12px" }}>
            上海市同技术领域平均: {coreTechArea.cityAverage || 58.5}分
          </div>
          {/* 进度条 */}
          <div style={{ position: "relative", height: "20px", backgroundColor: "#f3f4f6", borderRadius: "4px", overflow: "hidden" }}>
            <div style={{ 
              position: "absolute",
              left: `${techStrengthScore}%`,
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "0",
              height: "0",
              borderLeft: "6px solid transparent",
              borderRight: "6px solid transparent",
              borderBottom: "12px solid #2563eb"
            }}></div>
            <div style={{ 
              width: "100%", 
              height: "100%",
              background: "linear-gradient(to right, #e5e7eb 0%, #e5e7eb 100%)"
            }}></div>
          </div>
        </div>

        {/* 右侧：科技力雷达图 */}
        <div style={{ flex: 1, border: "1px solid #e8eaed", borderRadius: "8px", padding: "16px" }}>
          <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "8px", color: "#1f2937" }}>
            科技力评分 {techStrengthScore}分
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "16px" }}>
            <span style={{ color: "#2563eb" }}>●</span> 所查企业 
            <span style={{ color: "#10b981", marginLeft: "12px" }}>●</span> 产业平均
          </div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
            <svg width="300" height="300" viewBox="0 0 300 300">
              {/* 网格线 */}
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((scale, i) => (
                <circle
                  key={i}
                  cx="150"
                  cy="150"
                  r={100 * scale}
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
              ))}
              {/* 轴线 */}
              {radarDimensions.map((dim, index) => {
                const angle = (index * 2 * Math.PI) / radarDimensions.length - Math.PI / 2;
                const x2 = 150 + 100 * Math.cos(angle);
                const y2 = 150 + 100 * Math.sin(angle);
                return (
                  <line
                    key={index}
                    x1="150"
                    y1="150"
                    x2={x2}
                    y2={y2}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                );
              })}
              {/* 标签 */}
              {radarDimensions.map((dim, index) => {
                const angle = (index * 2 * Math.PI) / radarDimensions.length - Math.PI / 2;
                const x = 150 + 120 * Math.cos(angle);
                const y = 150 + 120 * Math.sin(angle);
                return (
                  <text
                    key={index}
                    x={x}
                    y={y}
                    fontSize="10"
                    fill="#6b7280"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {dim.name}
                  </text>
                );
              })}
              {/* 产业平均多边形 */}
              <path
                d={radarChart.avgPath}
                fill="rgba(16, 185, 129, 0.2)"
                stroke="#10b981"
                strokeWidth="2"
              />
              {/* 企业多边形 */}
              <path
                d={radarChart.companyPath}
                fill="rgba(37, 99, 235, 0.2)"
                stroke="#2563eb"
                strokeWidth="2"
              />
              {/* 数据点标签 */}
              {radarDimensions.map((dim, index) => {
                const point = radarChart.companyPoints[index];
                return (
                  <text
                    key={index}
                    x={point.x}
                    y={point.y - 8}
                    fontSize="9"
                    fill="#2563eb"
                    textAnchor="middle"
                    fontWeight="500"
                  >
                    {dim.value.toFixed(2)}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* 下半部分：趋势图 */}
      <div style={{ border: "1px solid #e8eaed", borderRadius: "8px", padding: "16px" }}>
        <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
          企业科技力变化趋势
        </div>
        <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "16px" }}>
          <span style={{ color: "#2563eb" }}>●</span> 企业科技力 
          <span style={{ color: "#10b981", marginLeft: "12px" }}>●</span> 全国平均分
        </div>
        <div style={{ position: "relative", height: "300px" }}>
          <svg width="100%" height="300" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid meet">
            {/* Y轴 */}
            <line x1="60" y1="20" x2="60" y2="280" stroke="#e5e7eb" strokeWidth="2" />
            {/* X轴 */}
            <line x1="60" y1="280" x2="750" y2="280" stroke="#e5e7eb" strokeWidth="2" />
            
            {/* Y轴刻度 */}
            {[0, 10, 20, 30, 40, 50, 60].map((val, i) => {
              const y = 280 - (val / 60) * 260;
              return (
                <g key={i}>
                  <line x1="55" y1={y} x2="60" y2={y} stroke="#e5e7eb" strokeWidth="1" />
                  <text x="50" y={y + 4} fontSize="10" fill="#6b7280" textAnchor="end">
                    {val}
                  </text>
                </g>
              );
            })}
            
            {/* X轴标签 */}
            {trendData.map((item, index) => {
              const x = 60 + (index * (690 / (trendData.length - 1)));
              return (
                <text
                  key={index}
                  x={x}
                  y="295"
                  fontSize="9"
                  fill="#6b7280"
                  textAnchor="middle"
                  transform={`rotate(-45 ${x} 295)`}
                >
                  {item.quarter}
                </text>
              );
            })}
            
            {/* 全国平均分折线 */}
            {trendData.length > 1 && (
              <polyline
                points={trendData.map((item, index) => {
                  const x = 60 + (index * (690 / (trendData.length - 1)));
                  const y = 280 - (item.nationalAverage / 60) * 260;
                  return `${x},${y}`;
                }).join(" ")}
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
              />
            )}
            
            {/* 全国平均分数据点 */}
            {trendData.map((item, index) => {
              const x = 60 + (index * (690 / (trendData.length - 1)));
              const y = 280 - (item.nationalAverage / 60) * 260;
              return (
                <circle key={`avg-${index}`} cx={x} cy={y} r="3" fill="#10b981" />
              );
            })}
            
            {/* 企业科技力折线 */}
            {trendData.length > 1 && (
              <polyline
                points={trendData.map((item, index) => {
                  const x = 60 + (index * (690 / (trendData.length - 1)));
                  const y = 280 - (item.companyScore / 60) * 260;
                  return `${x},${y}`;
                }).join(" ")}
                fill="none"
                stroke="#2563eb"
                strokeWidth="2"
              />
            )}
            
            {/* 企业科技力数据点 */}
            {trendData.map((item, index) => {
              const x = 60 + (index * (690 / (trendData.length - 1)));
              const y = 280 - (item.companyScore / 60) * 260;
              return (
                <circle key={`company-${index}`} cx={x} cy={y} r="3" fill="#2563eb" />
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};

// 中小企业评分子Tab
const SmeScoreSubTab = ({ customer, data }) => {
  if (!data || !data.smeScore) {
    return (
      <div style={{ padding: "40px 0", textAlign: "center", color: "#9ca3af" }}>
        正在加载中小企业评分数据...
      </div>
    );
  }

  const smeScore = data.smeScore;

  return (
    <div>
      <h4 style={{ fontSize: "14px", fontWeight: "600", marginBottom: "20px" }}>中小企业评分</h4>
      <div style={{ marginBottom: "24px" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "24px"
        }}>
          <div style={{
            width: "150px",
            height: "150px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            color: "white",
            boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)"
          }}>
            <div style={{ fontSize: "32px", fontWeight: "600" }}>
              {smeScore.totalScore}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.9 }}>综合评分</div>
          </div>
        </div>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "16px",
          marginBottom: "24px"
        }}>
          <div>
            <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
              经营能力评分
            </div>
            <div style={{ fontSize: "18px", fontWeight: "500", color: "#2563eb" }}>
              {smeScore.operationScore} 分
            </div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
              创新能力评分
            </div>
            <div style={{ fontSize: "18px", fontWeight: "500", color: "#10b981" }}>
              {smeScore.innovationScore} 分
            </div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
              成长性评分
            </div>
            <div style={{ fontSize: "18px", fontWeight: "500", color: "#f59e0b" }}>
              {smeScore.growthScore} 分
            </div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "4px" }}>
              信用评分
            </div>
            <div style={{ fontSize: "18px", fontWeight: "500", color: "#8b5cf6" }}>
              {smeScore.creditScore} 分
            </div>
          </div>
        </div>
        <div className="table">
          <div className="table-header">
            <div>评分维度</div>
            <div>得分</div>
            <div>权重</div>
            <div>加权得分</div>
          </div>
          {smeScore.dimensions && smeScore.dimensions.map((dim, index) => (
            <div key={index} className="table-row">
              <div>{dim.name}</div>
              <div>{dim.score} 分</div>
              <div>{dim.weight}%</div>
              <div>{dim.weightedScore.toFixed(1)} 分</div>
            </div>
          ))}
        </div>
      </div>
      {smeScore.level && (
        <div style={{
          padding: "16px",
          backgroundColor: "#f0fdf4",
          borderRadius: "8px",
          border: "1px solid #86efac"
        }}>
          <div style={{ fontSize: "12px", fontWeight: "600", marginBottom: "8px", color: "#166534" }}>
            评级结果
          </div>
          <div style={{ fontSize: "16px", fontWeight: "500", color: "#166534" }}>
            {smeScore.level}
          </div>
          {smeScore.recommendation && (
            <div style={{ fontSize: "13px", lineHeight: "1.6", color: "#1f2937", marginTop: "8px" }}>
              {smeScore.recommendation}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// 重点关注Tab
const FocusTab = ({ customer, data, onNavigateToProcessDetail }) => {
  // 调试信息
  useEffect(() => {
    console.log("FocusTab 组件渲染:", {
      hasData: !!data,
      hasProcesses: !!(data?.processes),
      processesCount: data?.processes?.length || 0,
      hasCallback: !!onNavigateToProcessDetail,
      callbackType: typeof onNavigateToProcessDetail,
      callbackName: onNavigateToProcessDetail?.name || "anonymous"
    });
  }, [data, onNavigateToProcessDetail]);
  
  if (!data) {
    return (
      <div className="card-body">
        <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
          正在加载重点关注数据...
        </div>
      </div>
    );
  }

  const { loyalty, processes, opportunities, progress, risks } = data || {};

  // 客户粘性雷达图
  const LoyaltyRadar = () => {
    if (!loyalty || !loyalty.dimensions) return null;

    const centerX = 150;
    const centerY = 150;
    const radius = 100;
    const dimensions = loyalty.dimensions;
    const angleStep = (2 * Math.PI) / dimensions.length;

    // 计算雷达图点
    const points = dimensions.map((dim, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const value = dim.value / 100; // 归一化到0-1
      const x = centerX + radius * value * Math.cos(angle);
      const y = centerY + radius * value * Math.sin(angle);
      return { x, y, label: dim.name, value: dim.value };
    });

    // 生成多边形路径
    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

    // 生成网格线
    const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];
    const gridLines = gridLevels.map(level => {
      const gridPoints = dimensions.map((_, index) => {
        const angle = index * angleStep - Math.PI / 2;
        const x = centerX + radius * level * Math.cos(angle);
        const y = centerY + radius * level * Math.sin(angle);
        return { x, y };
      });
      const gridPath = gridPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';
      return gridPath;
    });

    // 生成标签位置
    const labelPoints = dimensions.map((dim, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const x = centerX + (radius + 20) * Math.cos(angle);
      const y = centerY + (radius + 20) * Math.sin(angle);
      return { x, y, label: dim.name, value: dim.value };
    });

    return (
      <div style={{ padding: "20px" }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <svg width="300" height="300" style={{ overflow: "visible" }}>
            {/* 绘制网格线 */}
            {gridLines.map((path, i) => (
              <path
                key={i}
                d={path}
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="1"
              />
            ))}
            {/* 绘制维度轴线 */}
            {dimensions.map((_, index) => {
              const angle = index * angleStep - Math.PI / 2;
              const x = centerX + radius * Math.cos(angle);
              const y = centerY + radius * Math.sin(angle);
              return (
                <line
                  key={index}
                  x1={centerX}
                  y1={centerY}
                  x2={x}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
              );
            })}
            {/* 绘制数据多边形 */}
            <path
              d={pathData}
              fill="rgba(37, 99, 235, 0.2)"
              stroke="#2563eb"
              strokeWidth="2"
            />
            {/* 绘制数据点 */}
            {points.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r="4"
                fill="#2563eb"
              />
            ))}
            {/* 绘制标签 */}
            {labelPoints.map((lp, i) => (
              <g key={i}>
                <text
                  x={lp.x}
                  y={lp.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="11"
                  fill="#1f2937"
                  fontWeight="500"
                >
                  {lp.label}
                </text>
                <text
                  x={lp.x}
                  y={lp.y + 14}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="10"
                  fill="#2563eb"
                  fontWeight="600"
                >
                  {lp.value}%
                </text>
              </g>
            ))}
          </svg>
        </div>
        {loyalty.overallScore && (
          <div style={{ textAlign: "center", marginTop: "16px" }}>
            <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "4px" }}>
              综合粘性评分
            </div>
            <div style={{ fontSize: "20px", fontWeight: "600", color: "#2563eb" }}>
              {loyalty.overallScore} 分
            </div>
          </div>
        )}
        {/* 文字总结描述 */}
        {(() => {
          const avgValue = loyalty.dimensions.reduce((sum, dim) => sum + dim.value, 0) / loyalty.dimensions.length;
          const maxDim = loyalty.dimensions.reduce((max, dim) => dim.value > max.value ? dim : max, loyalty.dimensions[0]);
          const minDim = loyalty.dimensions.reduce((min, dim) => dim.value < min.value ? dim : min, loyalty.dimensions[0]);
          
          let summary = "";
          if (loyalty.overallScore >= 85) {
            summary = `客户粘性表现优秀，综合评分${loyalty.overallScore}分。${maxDim.name}表现突出（${maxDim.value}%），${minDim.name}相对较低（${minDim.value}%），建议加强${minDim.name}方面的服务，进一步提升客户整体粘性。`;
          } else if (loyalty.overallScore >= 70) {
            summary = `客户粘性表现良好，综合评分${loyalty.overallScore}分。${maxDim.name}表现较好（${maxDim.value}%），${minDim.name}有待提升（${minDim.value}%），建议重点关注${minDim.name}，通过针对性服务提升客户粘性。`;
          } else {
            summary = `客户粘性有提升空间，综合评分${loyalty.overallScore}分。${maxDim.name}表现相对较好（${maxDim.value}%），但${minDim.name}明显不足（${minDim.value}%），建议制定专项提升计划，全面改善客户关系。`;
          }
          
          return (
            <div style={{ 
              marginTop: "20px", 
              padding: "12px", 
              backgroundColor: "#f0f9ff", 
              borderRadius: "8px",
              border: "1px solid #bae6fd"
            }}>
              <div style={{ fontSize: "12px", color: "#1f2937", lineHeight: "1.6" }}>
                {summary}
              </div>
            </div>
          );
        })()}
      </div>
    );
  };

  return (
    <div className="card-body">
      {/* 在途流程 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>在途流程</h3>
        </div>
        <div className="card-body">
          {processes && processes.length > 0 ? (
            <div className="table">
              <div className="table-header">
                <div>流程名称</div>
                <div>当前节点</div>
                <div>发起时间</div>
                <div>状态</div>
                <div>操作</div>
              </div>
              {processes.map((process) => {
                const handleRowClick = (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  
                  console.log("=== 点击流程行 ===");
                  console.log("流程信息:", {
                    processId: process.id,
                    processName: process.name,
                    process: process
                  });
                  console.log("回调函数信息:", {
                    hasCallback: !!onNavigateToProcessDetail,
                    callbackType: typeof onNavigateToProcessDetail,
                    callbackValue: onNavigateToProcessDetail
                  });
                  
                  if (!onNavigateToProcessDetail) {
                    const errorMsg = "onNavigateToProcessDetail 回调函数不存在";
                    console.error(errorMsg);
                    alert(errorMsg);
                    return;
                  }
                  
                  if (!process.id) {
                    const errorMsg = "流程ID不存在";
                    console.error(errorMsg, process);
                    alert(errorMsg);
                    return;
                  }
                  
                  console.log("准备调用 onNavigateToProcessDetail，参数:", process.id);
                  try {
                    onNavigateToProcessDetail(process.id);
                    console.log("onNavigateToProcessDetail 调用成功");
                  } catch (error) {
                    console.error("调用 onNavigateToProcessDetail 时出错:", error);
                    alert("跳转失败: " + error.message);
                  }
                };
                
                return (
                  <div 
                    key={process.id} 
                    className="table-row"
                    style={{ 
                      cursor: "pointer",
                      position: "relative",
                      zIndex: 1
                    }}
                    onClick={handleRowClick}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#f9fafb";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#fff";
                    }}
                  >
                  <div>{process.name}</div>
                  <div>{process.currentNode}</div>
                  <div>{process.startTime}</div>
                  <div>
                    <span className={`tag ${
                      process.status === "processing" ? "tag-warning" :
                      process.status === "pending" ? "tag-info" :
                      "tag-success"
                    }`}>
                      {process.status === "processing" ? "进行中" :
                       process.status === "pending" ? "待处理" :
                       "已完成"}
                    </span>
                  </div>
                  <div>
                    <button
                      className="text-button"
                      style={{ fontSize: "11px", padding: "4px 8px" }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRowClick(e);
                      }}
                    >
                      查看详情
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: "20px", textAlign: "center", color: "#6b7280" }}>
              暂无在途流程
            </div>
          )}
        </div>
      </div>

      {/* 商机提醒 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>商机提醒</h3>
        </div>
        <div className="card-body">
          {opportunities && opportunities.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {opportunities.map((opp, index) => (
                <div
                  key={index}
                  style={{
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "8px",
                    border: "1px solid #e8eaed"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                    <div style={{ fontSize: "13px", fontWeight: "600", color: "#1f2937" }}>
                      {opp.title}
                    </div>
                    <span className={`tag ${
                      opp.priority === "high" ? "tag-danger" :
                      opp.priority === "medium" ? "tag-warning" :
                      "tag-info"
                    }`}>
                      {opp.priority === "high" ? "高优先级" :
                       opp.priority === "medium" ? "中优先级" :
                       "低优先级"}
                    </span>
                  </div>
                  <div style={{ fontSize: "12px", color: "#6b7280", lineHeight: "1.5" }}>
                    {opp.description}
                  </div>
                  {opp.expectedValue && (
                    <div style={{ fontSize: "12px", color: "#2563eb", marginTop: "8px", fontWeight: "500" }}>
                      预期价值: {opp.expectedValue}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: "20px", textAlign: "center", color: "#6b7280" }}>
              暂无商机提醒
            </div>
          )}
        </div>
      </div>

      {/* 通关进度 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>通关进度</h3>
        </div>
        <div className="card-body">
          {progress && progress.steps ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
              {progress.steps.map((step, index) => (
                <div key={index} style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: "12px", paddingBottom: index < progress.steps.length - 1 ? "16px" : "0" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{
                      width: "24px",
                      height: "24px",
                      borderRadius: "50%",
                      backgroundColor: step.completed ? "#22c55e" : "#e5e7eb",
                      color: step.completed ? "#ffffff" : "#9ca3af",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: "600",
                      flexShrink: 0,
                      zIndex: 1
                    }}>
                      {step.completed ? "✓" : index + 1}
                    </div>
                    {index < progress.steps.length - 1 && (
                      <div style={{
                        width: "2px",
                        height: "100%",
                        minHeight: "40px",
                        backgroundColor: step.completed ? "#22c55e" : "#e5e7eb",
                        marginTop: "4px"
                      }} />
                    )}
                  </div>
                  <div style={{ flex: 1, paddingTop: "2px" }}>
                    <div style={{ fontSize: "13px", fontWeight: "500", color: "#1f2937", marginBottom: "4px" }}>
                      {step.name}
                    </div>
                    {step.completed && step.completedTime && (
                      <div style={{ fontSize: "11px", color: "#6b7280" }}>
                        完成时间: {step.completedTime}
                      </div>
                    )}
                    {!step.completed && step.description && (
                      <div style={{ fontSize: "11px", color: "#6b7280" }}>
                        {step.description}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {progress.overallProgress !== undefined && (
                <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #e8eaed" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>整体进度</span>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: "#2563eb" }}>
                      {progress.overallProgress}%
                    </span>
                  </div>
                  <div style={{
                    width: "100%",
                    height: "8px",
                    backgroundColor: "#e5e7eb",
                    borderRadius: "4px",
                    overflow: "hidden"
                  }}>
                    <div style={{
                      width: `${progress.overallProgress}%`,
                      height: "100%",
                      backgroundColor: "#2563eb",
                      transition: "width 0.3s"
                    }} />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ padding: "20px", textAlign: "center", color: "#6b7280" }}>
              暂无通关进度信息
            </div>
          )}
        </div>
      </div>

      {/* 客户粘性 */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <h3>客户粘性</h3>
        </div>
        <LoyaltyRadar />
      </div>

      {/* 风险提示 */}
      <div className="card">
        <div className="card-header">
          <h3>风险提示</h3>
        </div>
        <div className="card-body">
          {risks && risks.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {risks.map((risk, index) => (
                <div
                  key={index}
                  style={{
                    padding: "12px",
                    backgroundColor: risk.level === "high" ? "#fef2f2" :
                                    risk.level === "medium" ? "#fffbeb" :
                                    "#f0f9ff",
                    borderRadius: "8px",
                    border: `1px solid ${
                      risk.level === "high" ? "#fecaca" :
                      risk.level === "medium" ? "#fde68a" :
                      "#bae6fd"
                    }`
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                    <div style={{ fontSize: "13px", fontWeight: "600", color: "#1f2937" }}>
                      {risk.title}
                    </div>
                    <span className={`tag ${
                      risk.level === "high" ? "tag-danger" :
                      risk.level === "medium" ? "tag-warning" :
                      "tag-info"
                    }`}>
                      {risk.level === "high" ? "高风险" :
                       risk.level === "medium" ? "中风险" :
                       "低风险"}
                    </span>
                  </div>
                  <div style={{ fontSize: "12px", color: "#6b7280", lineHeight: "1.5", marginBottom: "8px" }}>
                    {risk.description}
                  </div>
                  {risk.suggestion && (
                    <div style={{
                      fontSize: "12px",
                      color: "#2563eb",
                      padding: "8px",
                      backgroundColor: "#eff6ff",
                      borderRadius: "4px",
                      marginTop: "8px"
                    }}>
                      <strong>建议:</strong> {risk.suggestion}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: "20px", textAlign: "center", color: "#6b7280" }}>
              暂无风险提示
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

