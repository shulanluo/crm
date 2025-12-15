import React, { useEffect, useState } from "react";
import { SciTechPage } from "./SciTechPage";
import { TagAnalysisPage } from "./TagAnalysisPage";

const TAG_FILTER_MAP = {
  重点授信: { level: "核心" },
  结算活跃: { industry: "制造业" },
  产业链上游: { industry: "制造业" },
  科技园区: { industry: "科技服务" },
  绿色低碳: { industry: "综合集团" }
};

export const MarketingCenter = ({ onNavigate, subTab, onSubTabChange, onNavigateToDetail }) => {
  const [baseData, setBaseData] = useState(null); // 任务、看板、触达
  const [segmentData, setSegmentData] = useState(null); // 各子模块数据
  const [loading, setLoading] = useState(false);

  // 基础数据只加载一次
  useEffect(() => {
    const fetchBase = async () => {
      try {
        const res = await fetch("/api/marketing");
        const json = await res.json();
        setBaseData(json);
      } catch (e) {
        console.error("加载营销基础数据失败", e);
      }
    };
    fetchBase();
  }, []);

  // 子模块数据根据 subTab 加载
  useEffect(() => {
    const fetchSegment = async () => {
      try {
        setLoading(true);
        let endpoint = "/api/marketing/tag";
        if (subTab === "sciTech") {
          endpoint = "/api/marketing/sciTech";
        } else if (subTab === "inclusive") {
          endpoint = "/api/marketing/inclusive";
        } else if (subTab === "green") {
          endpoint = "/api/marketing/green";
        }
        const res = await fetch(endpoint);
        const json = await res.json();
        setSegmentData(json);
      } catch (e) {
        console.error("加载营销子模块数据失败", e);
      } finally {
        setLoading(false);
      }
    };
    fetchSegment();
  }, [subTab]);

  const tasks = baseData?.tasks ?? [];
  const kanban = baseData?.kanban ?? {};
  const touchOptions = baseData?.touchOptions ?? {};

  const tagAnalysis =
    segmentData?.tagAnalysis ?? { tags: [], customersByTag: {} };
  const sciTechList = segmentData?.sciTech ?? [];
  const inclusiveList = segmentData?.inclusive ?? [];
  const greenList = segmentData?.green ?? [];

  // 如果是分析圈客子页面，直接渲染TagAnalysisPage
  if (subTab === "tag") {
    return <TagAnalysisPage onNavigateToDetail={onNavigateToDetail} />;
  }

  // 如果是科创金融子页面，直接渲染SciTechPage
  if (subTab === "sciTech") {
    return <SciTechPage onNavigateToDetail={onNavigateToDetail} />;
  }

  return (
    <div className="page" id="marketing-center">
      <div className="page-actions" style={{ marginBottom: "16px" }}>
        <button className="primary-button">新建营销任务</button>
        <button className="secondary-button">新建营销活动</button>
      </div>

      {loading && !segmentData ? (
        <div className="card">正在加载营销中心数据...</div>
      ) : (
        <>
          <div className="grid grid-2-1">
            <div>
            <div className="card">
              <div className="card-header">
                <h3>我的营销任务</h3>
                <button className="text-button">全部任务</button>
              </div>
              <div className="table table-hover">
                <div className="table-header">
                  <div>任务名称</div>
                  <div>目标客户</div>
                  <div>截止日期</div>
                  <div>状态</div>
                </div>
                {tasks.map((t) => (
                  <div key={t.id} className="table-row">
                    <div>{t.name}</div>
                    <div>{t.target}</div>
                    <div>{t.deadline}</div>
                    <div>
                      <span
                        className={`tag ${
                          t.status === "processing"
                            ? "tag-warning"
                            : t.status === "planned"
                            ? "tag-info"
                            : "tag-success"
                        }`.trim()}
                      >
                        {t.status === "processing"
                          ? "进行中"
                          : t.status === "planned"
                          ? "计划中"
                          : "已完成"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>营销活动看板</h3>
                <div className="pill-group">
                  <span className="pill active">全部</span>
                  <span className="pill">进行中</span>
                  <span className="pill">已结束</span>
                </div>
              </div>
              <div className="kanban">
                <div className="kanban-column">
                  <div className="kanban-title">线索挖掘</div>
                  {(kanban.lead ?? []).map((item) => (
                    <div key={item.id} className="kanban-card">
                      <div className="kanban-card-title">{item.title}</div>
                      <div className="kanban-card-meta">{item.meta}</div>
                    </div>
                  ))}
                </div>
                <div className="kanban-column">
                  <div className="kanban-title">拜访跟进</div>
                  {(kanban.visiting ?? []).map((item) => (
                    <div key={item.id} className="kanban-card">
                      <div className="kanban-card-title">{item.title}</div>
                      <div className="kanban-card-meta">{item.meta}</div>
                    </div>
                  ))}
                </div>
                <div className="kanban-column">
                  <div className="kanban-title">签约转化</div>
                  {(kanban.signed ?? []).map((item) => (
                    <div key={item.id} className="kanban-card">
                      <div className="kanban-card-title">{item.title}</div>
                      <div className="kanban-card-meta">{item.meta}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="card">
              <div className="card-header">
                <h3>客户触达与记录</h3>
              </div>
              <div className="touch-panel">
                <div className="touch-form">
                  <div className="filter-group">
                    <label>选择客户</label>
                    <select>
                      <option>上海某某实业有限公司</option>
                      <option>苏州智联科技股份有限公司</option>
                      <option>杭州恒信集团有限公司</option>
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>触达方式</label>
                    <select>
                      {(touchOptions.channels ?? []).map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>沟通要点</label>
                    <textarea
                      rows="4"
                      placeholder="记录本次沟通的核心诉求、产品推荐和后续跟进计划..."
                    ></textarea>
                  </div>
                  <button className="primary-button full">
                    保存沟通记录
                  </button>
                </div>
              </div>
            </div>
          </div>
          </div>
        </>
      )}
    </div>
  );
};


