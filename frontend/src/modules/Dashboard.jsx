import React from "react";

export const Dashboard = ({ data, loading, onNavigateToAlertDetail }) => {
  if (loading && !data) {
    return <div className="card">正在加载首页数据...</div>;
  }

  const todos = data?.todos ?? [];
  const alerts = data?.alerts ?? [];
  const perf = data?.performanceSummary;

  return (
    <div className="page" id="dashboard">
      <div className="grid grid-2-1">
        <div>
          <div className="card">
            <div className="card-header">
              <h2>系统提醒</h2>
            </div>
            <ul className="timeline">
              {alerts.map((item) => (
                <li
                  key={item.id}
                  className="timeline-item"
                  onClick={() => onNavigateToAlertDetail && onNavigateToAlertDetail(item.id)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="timeline-time">{item.time}</div>
                  <div className="timeline-content">
                    <div className="timeline-title">{item.title}</div>
                    <div className="timeline-desc">{item.description}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <div className="card performance-card">
            <div className="card-header">
              <h2>业绩概览</h2>
            </div>
            <div className="kpi-grid">
              <div className="kpi-item">
                <div className="kpi-label">本月对公存款日均</div>
                <div className="kpi-value">{perf?.monthDepositAvg.value}</div>
                <div className="kpi-trend up">
                  较上月 {perf?.monthDepositAvg.change}
                </div>
              </div>
              <div className="kpi-item">
                <div className="kpi-label">本月对公贷款余额</div>
                <div className="kpi-value">{perf?.monthLoanBalance.value}</div>
                <div className="kpi-trend">
                  较上月 {perf?.monthLoanBalance.change}
                </div>
              </div>
              <div className="kpi-item">
                <div className="kpi-label">当年新增客户</div>
                <div className="kpi-value">{perf?.newCustomers.value}</div>
                <div className="kpi-trend up">
                  完成率 {perf?.newCustomers.completion}
                </div>
              </div>
              <div className="kpi-item">
                <div className="kpi-label">风险预警客户</div>
                <div className="kpi-value">{perf?.riskCustomers.value}</div>
                <div className="kpi-trend down">
                  环比 {perf?.riskCustomers.change}
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: "24px" }}>
            <div className="card-header">
              <h2>我的重点客户</h2>
            </div>
            <div className="list">
              {/* 这里可以根据业务替换为从后端获取的真实重点客户列表 */}
              <div className="list-item">
                <div>
                  <div className="list-title">上海某某实业有限公司</div>
                  <div className="list-subtitle">
                    制造业 · 对公贷款 1.2 亿 · 存款日均 3000万
                  </div>
                </div>
                <span className="tag tag-primary">重点维护</span>
              </div>
              <div className="list-item">
                <div>
                  <div className="list-title">苏州智联科技股份有限公司</div>
                  <div className="list-subtitle">
                    科技服务 · 授信额度 8000万 · 贸易融资活跃
                  </div>
                </div>
                <span className="tag tag-success">潜力客户</span>
              </div>
              <div className="list-item">
                <div>
                  <div className="list-title">杭州恒信集团有限公司</div>
                  <div className="list-subtitle">
                    综合集团 · 结算量大 · 交叉销售空间高
                  </div>
                </div>
                <span className="tag tag-warning">交叉营销</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};




