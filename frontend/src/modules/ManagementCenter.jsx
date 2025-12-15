import React, { useEffect, useState } from "react";

export const ManagementCenter = ({ subTab }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let endpoint = "/api/management";
        if (subTab === "goals") {
          endpoint = "/api/management/goals";
        } else if (subTab === "allocation") {
          endpoint = "/api/management/allocation";
        } else if (subTab === "realtime") {
          endpoint = "/api/management/realtime";
        } else if (subTab === "competition") {
          endpoint = "/api/management/competition";
        }
        const res = await fetch(endpoint);
        const json = await res.json();
        setData(json);
      } catch (e) {
        console.error("加载管理中心数据失败", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [subTab]);

  const performance = data?.performance;
  const ranking = data?.ranking ?? [];
  const structure = data?.structure;
  const goals = data?.goals ?? [];
  const allocation = data?.allocation ?? [];
  // 准实时业绩查询接口直接返回 { summary, details }
  const realtime = data || null;
  const competition = data?.competition ?? [];

  const renderOverview = () => (
    <div className="grid grid-2-1">
      <div>
        <div className="card">
          <div className="card-header">
            <h3>团队业绩总览</h3>
            <select className="inline-select" defaultValue="本月">
              <option>本月</option>
              <option>本季度</option>
              <option>本年</option>
            </select>
          </div>
          <div className="kpi-grid">
            <div className="kpi-item">
              <div className="kpi-label">对公存款日均</div>
              <div className="kpi-value">
                {performance?.kpis.depositAvg.value}
              </div>
              <div className="kpi-trend up">
                达成率 {performance?.kpis.depositAvg.completion}
              </div>
            </div>
            <div className="kpi-item">
              <div className="kpi-label">对公贷款余额</div>
              <div className="kpi-value">
                {performance?.kpis.loanBalance.value}
              </div>
              <div className="kpi-trend">
                达成率 {performance?.kpis.loanBalance.completion}
              </div>
            </div>
            <div className="kpi-item">
              <div className="kpi-label">中间业务收入</div>
              <div className="kpi-value">
                {performance?.kpis.feeIncome.value}
              </div>
              <div className="kpi-trend up">
                较同期 {performance?.kpis.feeIncome.change}
              </div>
            </div>
            <div className="kpi-item">
              <div className="kpi-label">不良率</div>
              <div className="kpi-value">{performance?.kpis.nplRatio.value}</div>
              <div className="kpi-trend down">
                {performance?.kpis.nplRatio.comment}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>客户经理业绩排行</h3>
          </div>
          <div className="table">
            <div className="table-header">
              <div>客户经理</div>
              <div>存款日均</div>
              <div>贷款余额</div>
              <div>新增客户数</div>
            </div>
            {ranking.map((m) => (
              <div key={m.id} className="table-row">
                <div>{m.name}</div>
                <div>{m.depositAvg}</div>
                <div>{m.loanBalance}</div>
                <div>{m.newCustomers} 户</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="card">
          <div className="card-header">
            <h3>客户结构与风险</h3>
          </div>
          <div className="segment-list">
            <div className="segment-item">
              <div>
                <div className="segment-title">行业分布</div>
                <div className="segment-subtitle">{structure?.industry}</div>
              </div>
              <div className="segment-badge primary">
                {structure?.industryStatus}
              </div>
            </div>
            <div className="segment-item">
              <div>
                <div className="segment-title">授信集中度</div>
                <div className="segment-subtitle">
                  {structure?.concentration}
                </div>
              </div>
              <div className="segment-badge warning">
                {structure?.concentrationStatus}
              </div>
            </div>
            <div className="segment-item">
              <div>
                <div className="segment-title">预警客户</div>
                <div className="segment-subtitle">
                  {structure?.warningCustomers}
                </div>
              </div>
              <div className="segment-badge danger">
                {structure?.warningStatus}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGoals = () => (
    <div className="card">
      <div className="card-header">
        <h3>经营目标设定</h3>
      </div>
      <div className="table">
        <div className="table-header">
          <div>团队</div>
          <div>全年存款目标</div>
          <div>全年贷款目标</div>
          <div>全年中收目标</div>
          <div>负责人</div>
        </div>
        {goals.map((g) => (
          <div key={g.id} className="table-row">
            <div>{g.team}</div>
            <div>{g.yearTargetDeposit}</div>
            <div>{g.yearTargetLoan}</div>
            <div>{g.yearTargetFee}</div>
            <div>{g.owner}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAllocation = () => (
    <div className="card">
      <div className="card-header">
        <h3>业绩分配</h3>
      </div>
      <div className="table">
        <div className="table-header">
          <div>客户经理</div>
          <div>存款目标</div>
          <div>贷款目标</div>
          <div>中收目标</div>
          <div>考核权重</div>
        </div>
        {allocation.map((a) => (
          <div key={a.id} className="table-row">
            <div>{a.manager}</div>
            <div>{a.depositTarget}</div>
            <div>{a.loanTarget}</div>
            <div>{a.feeTarget}</div>
            <div>{a.weight}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderRealtime = () => {
    // 若请求失败或尚未拿到数据，给一个兜底提示，避免整页报错
    if (!realtime || !realtime.summary) {
      return (
        <div className="card">
          <div className="card-header">
            <h3>准实时业绩查询</h3>
          </div>
          <div className="right-empty-text" style={{ padding: "32px 0" }}>
            暂无准实时业绩数据，请稍后重试。
          </div>
        </div>
      );
    }

    const summary = realtime.summary;
    const details = realtime.details ?? [];

    return (
      <div className="card">
        <div className="card-header">
          <div>
            <h3>准实时业绩查询</h3>
            <p className="card-subtitle">数据截止：{summary.time}</p>
          </div>
        </div>
        <div className="kpi-grid">
          <div className="kpi-item">
            <div className="kpi-label">对公存款日均</div>
            <div className="kpi-value">{summary.depositBalance}</div>
          </div>
          <div className="kpi-item">
            <div className="kpi-label">对公贷款余额</div>
            <div className="kpi-value">{summary.loanBalance}</div>
          </div>
          <div className="kpi-item">
            <div className="kpi-label">中间业务收入</div>
            <div className="kpi-value">{summary.feeIncome}</div>
          </div>
        </div>
        <div className="card" style={{ marginTop: 12 }}>
          <div className="card-header">
            <h3>机构实时业绩明细</h3>
          </div>
          <div className="table">
            <div className="table-header">
              <div>机构</div>
              <div>存款日均</div>
              <div>贷款余额</div>
              <div>中收收入</div>
            </div>
            {details.map((row) => (
              <div key={row.id} className="table-row">
                <div>{row.org}</div>
                <div>{row.depositBalance}</div>
                <div>{row.loanBalance}</div>
                <div>{row.feeIncome}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderCompetition = () => (
    <div className="card">
      <div className="card-header">
        <h3>组队打擂台</h3>
      </div>
      <div className="segment-list">
        {competition.map((c) => (
          <div key={c.id} className="segment-item">
            <div>
              <div className="segment-title">
                {c.groupName} · {c.metric}（{c.period}）
              </div>
              <div className="segment-subtitle">
                {c.groupA.name}：{c.groupA.value}（第{c.groupA.rank}名）
              </div>
              <div className="segment-subtitle">
                {c.groupB.name}：{c.groupB.value}（第{c.groupB.rank}名）
              </div>
            </div>
            <div className="segment-badge primary">打擂进行中</div>
          </div>
        ))}
      </div>
    </div>
  );

  const subtitleMap = {
    overview: "从团队/机构视角查看业绩指标、客户结构与风险情况",
    goals: "设定各团队年度/季度存贷款及中收目标",
    allocation: "将团队目标分解至客户经理，明确个人考核指标",
    realtime: "按准实时数据查看当前业绩达成情况",
    competition: "围绕关键指标组织团队打擂台，提升业务动能"
  };

  const subtitle = subtitleMap[subTab] ?? subtitleMap.overview;

  const renderBySubTab = () => {
    if (loading && !data) {
      return <div className="card">正在加载管理中心数据...</div>;
    }
    if (subTab === "goals") return renderGoals();
    if (subTab === "allocation") return renderAllocation();
    if (subTab === "realtime") return renderRealtime();
    if (subTab === "competition") return renderCompetition();
    return renderOverview();
  };

  return (
    <div className="page" id="management-center">
      {renderBySubTab()}
    </div>
  );
};




