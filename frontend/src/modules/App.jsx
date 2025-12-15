import React, { useEffect, useState } from "react";
import { Dashboard } from "./Dashboard";
import { CustomerCenter } from "./CustomerCenter";
import { CustomerOverview } from "./CustomerOverview";
import { CustomerDetail } from "./CustomerDetail";
import { MarketingCenter } from "./MarketingCenter";
import { ProcessCenter } from "./ProcessCenter";
import { ProcessDetail } from "./ProcessDetail";
import { AlertDetail } from "./AlertDetail";
import { TodoDetail } from "./TodoDetail";
import { ManagementCenter } from "./ManagementCenter";
import { ChatAssistant } from "./ChatAssistant";
import { AssistantCenter } from "./AssistantCenter";
import { DueDiligenceAssistant } from "./DueDiligenceAssistant";
import { RightPanel } from "./RightPanel";
import { BottomTasks } from "./BottomTasks";

const PAGE_TITLE_MAP = {
  dashboard: "首页工作台",
  "customer-center": "客户中心",
  "customer-overview": "客户综合视图",
  "marketing-center": "营销中心",
  "process-center": "流程中心",
  "management-center": "管理中心",
  "assistant-center": "智能助手"
};

export const App = () => {
  const [activeKey, setActiveKey] = useState("dashboard");
  const [customerId, setCustomerId] = useState(null); // 客户详情页的客户ID
  const [processId, setProcessId] = useState(null); // 流程详情页的流程ID
  const [alertId, setAlertId] = useState(null); // 提醒详情页的提醒ID
  const [todoId, setTodoId] = useState(null); // 待办任务详情页的任务ID
  const [dueDiligenceCustomerId, setDueDiligenceCustomerId] = useState(null); // 尽调助手的客户ID
  const [dueDiligenceCustomerName, setDueDiligenceCustomerName] = useState(null); // 尽调助手的客户名称
  const [dueDiligenceTodoId, setDueDiligenceTodoId] = useState(null); // 尽调助手关联的任务ID
  const [dashboardData, setDashboardData] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userRole, setUserRole] = useState("rm"); // rm: 客户经理, manager: 管理人员
  const [currentCustomer, setCurrentCustomer] = useState(null);
  const [marketingSubTab, setMarketingSubTab] = useState("tag"); // tag | sciTech | inclusive | green
  const [processSubTab, setProcessSubTab] = useState("start"); // start | view | pending
  const [customerSubOpen, setCustomerSubOpen] = useState(false);
  const [marketingOpen, setMarketingOpen] = useState(false);
  const [processOpen, setProcessOpen] = useState(false);
  const [managementSubTab, setManagementSubTab] = useState("overview"); // overview | goals | allocation | realtime | competition
  const [managementOpen, setManagementOpen] = useState(false);
  const [assistantSubTab, setAssistantSubTab] = useState("financial"); // financial | pricing | dueDiligence | marketing | postLoan | compliance
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [customerFilters, setCustomerFilters] = useState({
    name: "",
    customerNo: "",
    org: "全部",
    manager: "全部",
    industry: "全部",
    scale: "全部",
    depositBalance: "",
    loanBalance: "",
    accountType: "全部",
    amlRiskLevel: "全部"
  });

  const currentUserName = userRole === "rm" ? "王客户经理" : "张管理人员";
  const currentUserRoleText =
    userRole === "rm" ? "公司金融部 · 客户经理" : "总分支行 · 管理人员";

  useEffect(() => {
    // 初始化加载首页和客户数据
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [dashRes, customerRes] = await Promise.all([
          fetch("/api/dashboard"),
          fetch("/api/customers")
        ]);
        const dashJson = await dashRes.json();
        const customerJson = await customerRes.json();
        setDashboardData(dashJson);
        setCustomers(customerJson);
      } catch (e) {
        console.error("加载数据失败", e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const title = customerId 
    ? "客户详情" 
    : processId
    ? "流程处理"
    : alertId
    ? "提醒详情"
    : todoId
    ? "待办任务"
    : activeKey === "assistant-center"
    ? "智能助手"
    : PAGE_TITLE_MAP[activeKey] ?? "首页工作台";

  const handleNavigateToCustomerDetail = (id) => {
    setCustomerId(id);
  };

  const handleBackFromCustomerDetail = () => {
    setCustomerId(null);
  };

  const handleNavigateToProcessDetail = (id) => {
    console.log("handleNavigateToProcessDetail 被调用，参数:", id);
    // 如果当前在客户详情页，需要先清除customerId，才能显示流程详情页
    if (customerId) {
      console.log("当前在客户详情页，清除customerId");
      setCustomerId(null);
    }
    setProcessId(id);
    console.log("processId 已设置为:", id);
  };

  const handleBackFromProcessDetail = () => {
    setProcessId(null);
  };

  const handleNavigateToAlertDetail = (id) => {
    setAlertId(id);
  };

  const handleBackFromAlertDetail = () => {
    setAlertId(null);
  };

  const handleNavigateToTodoDetail = (id) => {
    setTodoId(id);
  };

  const handleBackFromTodoDetail = () => {
    setTodoId(null);
  };

  const handleNavigateToDueDiligence = (customerId, customerName, todoId) => {
    setDueDiligenceCustomerId(customerId);
    setDueDiligenceCustomerName(customerName);
    setDueDiligenceTodoId(todoId);
    // 清除其他详情页状态
    setCustomerId(null);
    setProcessId(null);
    setAlertId(null);
    setTodoId(null);
  };

  const handleBackFromDueDiligence = () => {
    setDueDiligenceCustomerId(null);
    setDueDiligenceCustomerName(null);
    setDueDiligenceTodoId(null);
  };

  const renderPage = () => {
    // 如果正在查看尽调助手，显示尽调助手页（最高优先级）
    if (dueDiligenceCustomerId || dueDiligenceTodoId) {
      return (
        <DueDiligenceAssistant
          customerId={dueDiligenceCustomerId}
          customerName={dueDiligenceCustomerName}
          todoId={dueDiligenceTodoId}
          onBack={handleBackFromDueDiligence}
        />
      );
    }

    // 如果正在查看流程详情，显示详情页（优先级高于客户详情）
    if (processId) {
      return (
        <ProcessDetail
          processId={processId}
          onBack={handleBackFromProcessDetail}
          onNavigateToCustomerDetail={handleNavigateToCustomerDetail}
        />
      );
    }

    // 如果正在查看客户详情，显示详情页
    if (customerId) {
      return (
        <CustomerDetail
          customerId={customerId}
          onBack={handleBackFromCustomerDetail}
          onNavigateToProcessDetail={handleNavigateToProcessDetail}
        />
      );
    }

    // 如果正在查看提醒详情，显示详情页
    if (alertId) {
      return (
        <AlertDetail
          alertId={alertId}
          onBack={handleBackFromAlertDetail}
        />
      );
    }

    // 如果正在查看待办任务详情，显示详情页
    if (todoId) {
      return (
        <TodoDetail
          todoId={todoId}
          onBack={handleBackFromTodoDetail}
          onNavigateToCustomerDetail={handleNavigateToCustomerDetail}
          onNavigateToDueDiligence={handleNavigateToDueDiligence}
        />
      );
    }

    switch (activeKey) {
      case "dashboard":
        return (
          <Dashboard
            data={dashboardData}
            loading={loading}
            onNavigateToAlertDetail={handleNavigateToAlertDetail}
          />
        );
      case "customer-center":
        return (
          <CustomerCenter
            customers={customers}
            currentCustomer={currentCustomer}
            onCustomerChange={setCurrentCustomer}
            filters={customerFilters}
            onFilterChange={setCustomerFilters}
            userRole={userRole}
            currentUserName={currentUserName}
            onNavigateToDetail={handleNavigateToCustomerDetail}
          />
        );
      case "customer-overview":
        return (
          <CustomerOverview
            customers={customers}
            userRole={userRole}
            currentUserName={currentUserName}
            onNavigateToDetail={handleNavigateToCustomerDetail}
          />
        );
      case "marketing-center":
        return (
          <MarketingCenter
            onNavigate={handleNavigate}
            subTab={marketingSubTab}
            onSubTabChange={setMarketingSubTab}
            onNavigateToDetail={handleNavigateToCustomerDetail}
          />
        );
      case "process-center":
        return (
          <ProcessCenter
            subTab={processSubTab}
            onNavigateToDetail={handleNavigateToProcessDetail}
          />
        );
      case "management-center":
        return <ManagementCenter subTab={managementSubTab} />;
      case "assistant-center":
        return <AssistantCenter subTab={assistantSubTab} />;
      default:
        return (
          <div className="card">
            <h2>{title}</h2>
            <p className="card-subtitle">
              此模块目前为占位视图，你可以在此基础上继续扩展具体业务页面和接口。
            </p>
          </div>
        );
    }
  };

  const handleNavigate = (menuKey, filters) => {
    setActiveKey(menuKey);
    if (menuKey === "customer-center" && filters) {
      setCustomerFilters((prev) => ({
        ...prev,
        ...filters
      }));
    }
    if (menuKey === "customer-center" || menuKey === "customer-overview") {
      setCustomerSubOpen(true);
    }
    if (menuKey === "marketing-center") {
      setMarketingOpen(true);
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-mark">B</div>
          <div className="logo-text">
            <div className="logo-title">对公CRM</div>
            <div className="logo-subtitle">Corporate Banking</div>
          </div>
        </div>
        <nav className="nav">
          <div className="nav-section-title">主导航</div>

          <button
            className={`nav-item ${
              activeKey === "dashboard" ? "active" : ""
            }`.trim()}
            onClick={() => setActiveKey("dashboard")}
          >
            <span className="nav-icon">🏠</span>
            <span>首页工作台</span>
          </button>

          <button
            className={`nav-item ${
              activeKey === "customer-center" ||
              activeKey === "customer-overview"
                ? "active"
                : ""
            }`.trim()}
            onClick={() => {
              setActiveKey("customer-center");
              setCustomerSubOpen((v) => !v);
            }}
          >
            <span className="nav-icon">👤</span>
            <span>客户中心</span>
            <span
              className={`nav-arrow ${customerSubOpen ? "open" : ""}`.trim()}
            >
              ▾
            </span>
          </button>
          {customerSubOpen && (
            <div className="nav-sub">
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "customer-center" ? "active" : ""
                }`.trim()}
                onClick={() => setActiveKey("customer-center")}
              >
                我的客户
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "customer-overview" ? "active" : ""
                }`.trim()}
                onClick={() => setActiveKey("customer-overview")}
              >
                客户综合视图
              </button>
            </div>
          )}

          <button
            className={`nav-item ${
              activeKey === "marketing-center" ? "active" : ""
            }`.trim()}
            onClick={() => {
              setActiveKey("marketing-center");
              setMarketingOpen((v) => !v);
            }}
          >
            <span className="nav-icon">📣</span>
            <span>营销中心</span>
            <span className={`nav-arrow ${marketingOpen ? "open" : ""}`.trim()}>
              ▾
            </span>
          </button>
          {marketingOpen && (
            <div className="nav-sub">
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "marketing-center" && marketingSubTab === "tag"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("marketing-center");
                  setMarketingSubTab("tag");
                }}
              >
                分析圈客
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "marketing-center" &&
                  marketingSubTab === "sciTech"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("marketing-center");
                  setMarketingSubTab("sciTech");
                }}
              >
                科创金融
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "marketing-center" &&
                  marketingSubTab === "inclusive"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("marketing-center");
                  setMarketingSubTab("inclusive");
                }}
              >
                普惠金融
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "marketing-center" &&
                  marketingSubTab === "green"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("marketing-center");
                  setMarketingSubTab("green");
                }}
              >
                绿色金融
              </button>
            </div>
          )}

          <button
            className={`nav-item ${
              activeKey === "process-center" ? "active" : ""
            }`.trim()}
            onClick={() => {
              setActiveKey("process-center");
              setProcessOpen((v) => !v);
            }}
          >
            <span className="nav-icon">🔁</span>
            <span>流程中心</span>
            <span className={`nav-arrow ${processOpen ? "open" : ""}`.trim()}>
              ▾
            </span>
          </button>
          {processOpen && (
            <div className="nav-sub">
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "process-center" && processSubTab === "start"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("process-center");
                  setProcessSubTab("start");
                }}
              >
                流程发起
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "process-center" && processSubTab === "view"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("process-center");
                  setProcessSubTab("view");
                }}
              >
                流程查看
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "process-center" && processSubTab === "pending"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("process-center");
                  setProcessSubTab("pending");
                }}
              >
                待我处理
              </button>
            </div>
          )}

          <button
            className={`nav-item ${
              activeKey === "management-center" ? "active" : ""
            }`.trim()}
            onClick={() => {
              setActiveKey("management-center");
              setManagementOpen((v) => !v);
            }}
          >
            <span className="nav-icon">📊</span>
            <span>管理中心</span>
            <span
              className={`nav-arrow ${managementOpen ? "open" : ""}`.trim()}
            >
              ▾
            </span>
          </button>
          {managementOpen && (
            <div className="nav-sub">
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "management-center" &&
                  managementSubTab === "overview"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("management-center");
                  setManagementSubTab("overview");
                }}
              >
                业绩总览
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "management-center" &&
                  managementSubTab === "goals"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("management-center");
                  setManagementSubTab("goals");
                }}
              >
                经营目标设定
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "management-center" &&
                  managementSubTab === "allocation"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("management-center");
                  setManagementSubTab("allocation");
                }}
              >
                业绩分配
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "management-center" &&
                  managementSubTab === "realtime"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("management-center");
                  setManagementSubTab("realtime");
                }}
              >
                准实时业绩查询
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "management-center" &&
                  managementSubTab === "competition"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("management-center");
                  setManagementSubTab("competition");
                }}
              >
                组队打擂台
              </button>
            </div>
          )}

          <button
            className={`nav-item ${
              activeKey === "assistant-center" ? "active" : ""
            }`.trim()}
            onClick={() => {
              setActiveKey("assistant-center");
              setAssistantOpen((v) => !v);
            }}
          >
            <span className="nav-icon">🤖</span>
            <span>智能助手</span>
            <span className={`nav-arrow ${assistantOpen ? "open" : ""}`.trim()}>
              ▾
            </span>
          </button>
          {assistantOpen && (
            <div className="nav-sub">
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "assistant-center" && assistantSubTab === "financial"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("assistant-center");
                  setAssistantSubTab("financial");
                }}
              >
                金融服务方案助手
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "assistant-center" && assistantSubTab === "pricing"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("assistant-center");
                  setAssistantSubTab("pricing");
                }}
              >
                定价测算助手
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "assistant-center" && assistantSubTab === "dueDiligence"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("assistant-center");
                  setAssistantSubTab("dueDiligence");
                }}
              >
                尽调助手
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "assistant-center" && assistantSubTab === "marketing"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("assistant-center");
                  setAssistantSubTab("marketing");
                }}
              >
                营销助手
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "assistant-center" && assistantSubTab === "postLoan"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("assistant-center");
                  setAssistantSubTab("postLoan");
                }}
              >
                贷后助手
              </button>
              <button
                type="button"
                className={`nav-sub-item ${
                  activeKey === "assistant-center" && assistantSubTab === "compliance"
                    ? "active"
                    : ""
                }`.trim()}
                onClick={() => {
                  setActiveKey("assistant-center");
                  setAssistantSubTab("compliance");
                }}
              >
                合规助手
              </button>
            </div>
          )}
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <h1 className="page-title">{title}</h1>
          </div>
          <div className="topbar-right">
            <div className="user-mini">
              <div className="user-avatar">
                {userRole === "rm" ? "王" : "张"}
              </div>
              <div className="user-info">
                <div className="user-name">{currentUserName}</div>
                <div className="user-role">{currentUserRoleText}</div>
              </div>
            </div>
            <div className="role-switch">
              <button
                type="button"
                className={`role-switch-btn ${
                  userRole === "rm" ? "active" : ""
                }`.trim()}
                onClick={() => setUserRole("rm")}
              >
                客户经理
              </button>
              <button
                type="button"
                className={`role-switch-btn ${
                  userRole === "manager" ? "active" : ""
                }`.trim()}
                onClick={() => setUserRole("manager")}
              >
                管理人员
              </button>
            </div>
            <div className="search-box">
              <input
                type="text"
                placeholder="搜索客户 / 账号 / 联系人..."
              />
            </div>
            <button className="icon-button">
              🔔
              <span className="badge">5</span>
            </button>
            <button className="icon-button">⚙️</button>
          </div>
        </header>
        <section className="content">
          <div className="layout-main">
            <div className="layout-main-body">{renderPage()}</div>
            <RightPanel
              activeKey={activeKey}
              userRole={userRole}
              assistantElement={
                <ChatAssistant
                  onNavigate={handleNavigate}
                  activeKey={activeKey}
                  currentCustomer={currentCustomer}
                  userRole={userRole}
                  onNavigateToDueDiligence={handleNavigateToDueDiligence}
                />
              }
            />
          </div>
        </section>
        {/* 只有在非详情页时才显示待办任务模块 */}
        {!customerId && !processId && !alertId && !todoId && (
          <BottomTasks
            todos={dashboardData?.todos || []}
            onNavigateToDetail={handleNavigateToTodoDetail}
          />
        )}
      </main>
    </div>
  );
};


