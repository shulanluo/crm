import React from "react";

const QUICK_ACTIONS_RM = {
  dashboard: ["新建待办事项", "查看全部提醒", "查看重点客户"],
  "customer-center": ["新建客户", "批量导入客户", "导出客户列表"],
  "marketing-center": ["新建营销任务", "新建营销活动", "查看营销看板"],
  "process-center": ["发起新流程", "查看全部流程", "查看审批统计"],
  "management-center": ["查看个人业绩", "查看客户贡献度", "查看风险预警客户"]
};

const QUICK_ACTIONS_MANAGER = {
  dashboard: ["查看团队看板", "查看全行提醒", "导出报表"],
  "customer-center": ["查看重点客户名单", "查看行业结构", "导出客户结构报表"],
  "marketing-center": ["查看团队营销完成率", "下达营销任务", "查看活动效果"],
  "process-center": ["查看全行流程效率", "查看审批瓶颈", "查看风险流程"],
  "management-center": ["导出业绩报表", "查看客户结构分析", "查看客户经理排行"]
};

export const RightPanel = ({ activeKey, userRole, assistantElement }) => {
  const actionsMap =
    userRole === "manager" ? QUICK_ACTIONS_MANAGER : QUICK_ACTIONS_RM;
  const normalizedKey =
    activeKey === "customer-overview" ? "customer-center" : activeKey;
  const actions = actionsMap[normalizedKey] || [];

  return (
    <aside className="right-rail">
      <div className="card right-card">
        <div className="card-header">
          <h3>快捷功能</h3>
        </div>
        <div className="right-actions">
          {actions.map((a) => (
            <button key={a} className="right-action-btn" type="button">
              {a}
            </button>
          ))}
          {actions.length === 0 && (
            <div className="right-empty-text">
              当前模块暂无特定快捷功能，可通过主界面操作。
            </div>
          )}
        </div>
      </div>
      {assistantElement && (
        <div className="assistant-wrapper">{assistantElement}</div>
      )}
    </aside>
  );
};


