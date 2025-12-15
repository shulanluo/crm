import React, { useEffect, useState } from "react";

export const ProcessCenter = ({ subTab, onNavigateToDetail }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let endpoint = "/api/process";
        if (subTab === "start") {
          endpoint = "/api/process/start";
        } else if (subTab === "pending") {
          endpoint = "/api/process/pending";
        }
        const res = await fetch(endpoint);
        const json = await res.json();
        setData(json);
      } catch (e) {
        console.error("加载流程中心数据失败", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [subTab]);

  const flows = data?.flows ?? [];
  const stats = data?.stats;
  const timeline = data?.creditFlowTimeline ?? [];
  const templates = data?.templates ?? [];
  const pending = data?.pending ?? [];

  const renderContent = () => {
    if (loading && !data) {
      return <div className="card">正在加载流程中心数据...</div>;
    }

    if (subTab === "start") {
      return (
        <div className="card">
          <div className="card-header">
            <h3>流程发起</h3>
          </div>
          <div className="segment-list">
            {templates.map((t) => (
              <div key={t.id} className="segment-item">
                <div>
                  <div className="segment-title">{t.name}</div>
                  <div className="segment-subtitle">
                    类型：{t.category} · 目标时效：{t.sla}
                  </div>
                  <div className="segment-subtitle">{t.desc}</div>
                </div>
                <button className="primary-button thin">发起</button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (subTab === "pending") {
      return (
        <div className="card">
          <div className="card-header">
            <h3>待我处理流程</h3>
          </div>
          <div className="table table-hover">
            <div className="table-header">
              <div>流程名称</div>
              <div>客户名称</div>
              <div>当前节点</div>
              <div>接收时间</div>
              <div>截止时间</div>
              <div>优先级</div>
            </div>
            {pending.map((p) => (
              <div
                key={p.id}
                className="table-row"
                onClick={() => onNavigateToDetail && onNavigateToDetail(p.id)}
                style={{ cursor: "pointer" }}
              >
                <div>{p.name}</div>
                <div>{p.customerName}</div>
                <div>{p.currentNode}</div>
                <div>{p.receivedAt}</div>
                <div>{p.dueTime}</div>
                <div>
                  <span
                    className={`tag ${
                      p.priority === "high"
                        ? "tag-danger"
                        : p.priority === "medium"
                        ? "tag-warning"
                        : "tag-info"
                    }`.trim()}
                  >
                    {p.priority === "high"
                      ? "高"
                      : p.priority === "medium"
                      ? "中"
                      : "低"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 默认：流程查看
    return (
      <div className="grid grid-2-1">
        <div>
          <div className="card">
            <div className="card-header">
              <h3>我的流程</h3>
              <button className="text-button">发起新流程</button>
            </div>
            <div className="table table-hover">
              <div className="table-header">
                <div>流程名称</div>
                <div>客户名称</div>
                <div>当前节点</div>
                <div>状态</div>
              </div>
              {flows.map((f) => (
                <div key={f.id} className="table-row">
                  <div>{f.name}</div>
                  <div>{f.customerName}</div>
                  <div>{f.currentNode}</div>
                  <div>
                    <span
                      className={`tag ${
                        f.status === "approving"
                          ? "tag-warning"
                          : f.status === "handling"
                          ? "tag-info"
                          : "tag-success"
                      }`.trim()}
                    >
                      {f.status === "approving"
                        ? "审批中"
                        : f.status === "handling"
                        ? "处理中"
                        : "结束"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>流程统计</h3>
            </div>
            <div className="kpi-grid">
              <div className="kpi-item">
                <div className="kpi-label">本月发起流程</div>
                <div className="kpi-value">
                  {stats?.startedThisMonth} 个
                </div>
              </div>
              <div className="kpi-item">
                <div className="kpi-label">平均审批时长</div>
                <div className="kpi-value">
                  {stats?.avgApprovalDays} 天
                </div>
              </div>
              <div className="kpi-item">
                <div className="kpi-label">逾期待办</div>
                <div className="kpi-value">{stats?.overdueTodos} 个</div>
              </div>
              <div className="kpi-item">
                <div className="kpi-label">退回流程</div>
                <div className="kpi-value">{stats?.returnedFlows} 个</div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <div className="card-header">
              <h3>流程流转轨迹</h3>
              <div className="pill-group">
                <span className="pill active">授信审批流程</span>
                <span className="pill">开户流程</span>
              </div>
            </div>
            <div className="flow-timeline">
              {timeline.map((step) => (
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
      </div>
    );
  };

  const subtitleMap = {
    start: "选择合适的业务模版，一键发起对公业务流程",
    view: "查看已发起流程的审批进度和统计情况",
    pending: "集中查看当前待你处理的审批任务"
  };

  const subtitle = subtitleMap[subTab] ?? subtitleMap.view;

  return (
    <div className="page" id="process-center">
      {renderContent()}
    </div>
  );
};




