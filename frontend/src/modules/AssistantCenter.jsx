import React, { useState } from "react";
import { ChatAssistant } from "./ChatAssistant";

export const AssistantCenter = ({ subTab }) => {
  // 根据子菜单类型设置不同的助手提示和上下文
  const getAssistantConfig = () => {
    switch (subTab) {
      case "financial":
        return {
          title: "金融服务方案助手",
          description: "协助您为客户制定个性化的金融服务方案",
          defaultQuestion: "我需要为客户制定金融服务方案，请协助我。",
          context: {
            assistantType: "financial",
            capabilities: [
              "分析客户需求",
              "推荐合适的产品组合",
              "制定服务方案",
              "评估方案可行性"
            ]
          }
        };
      case "pricing":
        return {
          title: "定价测算助手",
          description: "协助您进行产品定价和收益测算",
          defaultQuestion: "我需要进行产品定价测算，请协助我。",
          context: {
            assistantType: "pricing",
            capabilities: [
              "利率定价计算",
              "收益测算",
              "风险评估",
              "定价策略建议"
            ]
          }
        };
      case "dueDiligence":
        return {
          title: "尽调助手",
          description: "协助您完成客户尽职调查工作",
          defaultQuestion: "我需要完成客户尽职调查，请协助我。",
          context: {
            assistantType: "dueDiligence",
            capabilities: [
              "制定尽调清单",
              "分析企业基本情况",
              "评估经营和财务状况",
              "识别风险因素",
              "生成尽调报告"
            ]
          }
        };
      case "marketing":
        return {
          title: "营销助手",
          description: "协助您制定营销策略和客户触达方案",
          defaultQuestion: "我需要制定营销策略，请协助我。",
          context: {
            assistantType: "marketing",
            capabilities: [
              "分析客户画像",
              "制定营销策略",
              "推荐营销话术",
              "制定触达方案"
            ]
          }
        };
      case "postLoan":
        return {
          title: "贷后助手",
          description: "协助您进行贷后管理和风险监控",
          defaultQuestion: "我需要进行贷后管理，请协助我。",
          context: {
            assistantType: "postLoan",
            capabilities: [
              "贷后检查计划",
              "风险监控分析",
              "预警信号识别",
              "贷后报告生成"
            ]
          }
        };
      case "compliance":
        return {
          title: "合规助手",
          description: "协助您进行合规审查和风险控制",
          defaultQuestion: "我需要进行合规审查，请协助我。",
          context: {
            assistantType: "compliance",
            capabilities: [
              "合规性检查",
              "风险评估",
              "合规建议",
              "风险控制措施"
            ]
          }
        };
      default:
        return {
          title: "智能助手",
          description: "AI智能助手，协助您完成各项工作",
          defaultQuestion: "您好，我是AI助手，有什么可以帮助您的？",
          context: {
            assistantType: "general"
          }
        };
    }
  };

  const config = getAssistantConfig();

  return (
    <div className="page" id="assistant-center">
      <div className="card">
        <div className="card-header">
          <h3>{config.title}</h3>
        </div>
        <div className="card-body">
          <div style={{ 
            marginBottom: "20px", 
            padding: "16px", 
            backgroundColor: "#f0f9ff", 
            borderRadius: "8px",
            border: "1px solid #bae6fd"
          }}>
            <div style={{ fontSize: "13px", color: "#1f2937", lineHeight: "1.6" }}>
              {config.description}
            </div>
            {config.context.capabilities && (
              <div style={{ marginTop: "12px" }}>
                <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px", fontWeight: "500" }}>
                  功能特点：
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {config.context.capabilities.map((capability, index) => (
                    <span
                      key={index}
                      style={{
                        fontSize: "11px",
                        padding: "4px 10px",
                        backgroundColor: "#ffffff",
                        border: "1px solid #bae6fd",
                        borderRadius: "12px",
                        color: "#1e40af"
                      }}
                    >
                      {capability}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* AI助手组件 */}
          <div style={{
            border: "1px solid #e8eaed",
            borderRadius: "12px",
            overflow: "hidden",
            backgroundColor: "#ffffff"
          }}>
            <ChatAssistant
              onNavigate={() => {}}
              activeKey="assistant-center"
              currentCustomer={null}
              userRole="rm"
              assistantType={config.context.assistantType}
              defaultQuestion={config.defaultQuestion}
            />
          </div>
        </div>
      </div>
    </div>
  );
};


