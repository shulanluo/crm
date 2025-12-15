import React, { useMemo, useRef, useState, useEffect } from "react";

export const BottomTasks = ({ todos = [], onNavigateToDetail }) => {
  const scrollContainerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  // 解析截止时间，计算剩余天数
  const parseDeadline = (deadline) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    if (deadline.includes("今日")) {
      // 今日 16:00 格式
      const today = new Date();
      const timeMatch = deadline.match(/(\d{1,2}):(\d{2})/);
      if (timeMatch) {
        today.setHours(parseInt(timeMatch[1]), parseInt(timeMatch[2]), 0, 0);
      } else {
        today.setHours(23, 59, 59, 999);
      }
      return today;
    } else if (deadline.includes("明日")) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(23, 59, 59, 999);
      return tomorrow;
    } else if (deadline.includes("天内")) {
      // "2 天内"、"3 天内" 格式
      const daysMatch = deadline.match(/(\d+)\s*天内/);
      if (daysMatch) {
        const days = parseInt(daysMatch[1]);
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + days);
        targetDate.setHours(23, 59, 59, 999);
        return targetDate;
      }
    } else if (deadline.includes("天后")) {
      // "3 天后" 格式
      const daysMatch = deadline.match(/(\d+)\s*天后/);
      if (daysMatch) {
        const days = parseInt(daysMatch[1]);
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + days);
        targetDate.setHours(23, 59, 59, 999);
        return targetDate;
      }
    } else if (deadline.match(/^\d{2}-\d{2}$/)) {
      // "12-15" 格式（月-日）
      const [month, day] = deadline.split("-").map(Number);
      const targetDate = new Date(now.getFullYear(), month - 1, day);
      if (targetDate < now) {
        targetDate.setFullYear(targetDate.getFullYear() + 1);
      }
      targetDate.setHours(23, 59, 59, 999);
      return targetDate;
    }
    
    // 默认返回一个较远的日期
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 30);
    return defaultDate;
  };

  // 计算剩余天数
  const getDaysRemaining = (deadline) => {
    const deadlineDate = parseDeadline(deadline);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    deadlineDate.setHours(0, 0, 0, 0);
    
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // 根据剩余天数获取卡片颜色
  const getCardColor = (daysRemaining) => {
    if (daysRemaining <= 1) {
      return "#fee2e2"; // 红色背景
    } else if (daysRemaining <= 3) {
      return "#fef3c7"; // 黄色背景
    } else {
      return "#d1fae5"; // 绿色背景
    }
  };

  // 排序和显示所有任务
  const displayTodos = useMemo(() => {
    // 添加剩余天数字段并排序
    const todosWithDays = todos.map(todo => ({
      ...todo,
      daysRemaining: getDaysRemaining(todo.deadline)
    }));
    
    // 按剩余天数排序（越紧急的越靠前）
    todosWithDays.sort((a, b) => a.daysRemaining - b.daysRemaining);
    
    return todosWithDays; // 显示所有任务，不再限制为6个
  }, [todos]);

  const [canScroll, setCanScroll] = useState(false);

  // 处理滚动事件，更新进度条
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollLeft = container.scrollLeft;
      const scrollWidth = container.scrollWidth;
      const clientWidth = container.clientWidth;
      const maxScroll = scrollWidth - clientWidth;
      
      if (maxScroll > 0) {
        setCanScroll(true);
        const progress = (scrollLeft / maxScroll) * 100;
        setScrollProgress(progress);
      } else {
        setCanScroll(false);
        setScrollProgress(0);
      }
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      // 延迟检查，确保DOM已渲染
      setTimeout(() => {
        handleScroll();
      }, 100);
      // 监听窗口大小变化
      window.addEventListener('resize', handleScroll);
      return () => {
        container.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleScroll);
      };
    }
  }, [displayTodos]);

  if (displayTodos.length === 0) {
    return null;
  }

  const getPriorityTag = (priority) => {
    switch (priority) {
      case "high":
        return { className: "tag-danger", text: "高" };
      case "medium":
        return { className: "tag-warning", text: "中" };
      case "low":
        return { className: "tag-info", text: "低" };
      default:
        return { className: "tag-info", text: "中" };
    }
  };

  return (
    <div className="bottom-tasks">
      <div className="card">
        <div className="card-header">
          <h3>待办任务</h3>
        </div>
        <div 
          ref={scrollContainerRef}
          className="todo-cards-grid"
          style={{
            display: "flex",
            overflowX: "auto",
            overflowY: "hidden",
            gap: "10px",
            paddingBottom: "8px",
            scrollbarWidth: "thin",
            scrollbarColor: "#cbd5e1 #f1f5f9"
          }}
          onScroll={handleScroll}
        >
          {displayTodos.map((t) => {
            const priorityTag = getPriorityTag(t.priority);
            const cardColor = getCardColor(t.daysRemaining);
            return (
              <div
                key={t.id}
                className="todo-card"
                onClick={() => onNavigateToDetail && onNavigateToDetail(t.id)}
                style={{ 
                  cursor: "pointer",
                  backgroundColor: cardColor,
                  borderLeft: `4px solid ${
                    t.daysRemaining <= 1 ? "#ef4444" :
                    t.daysRemaining <= 3 ? "#f59e0b" :
                    "#10b981"
                  }`,
                  flexShrink: 0,
                  minWidth: "140px",
                  maxWidth: "140px"
                }}
              >
                <div className="todo-card-header">
                  <div className="todo-card-title">{t.title}</div>
                  <span className={`tag ${priorityTag.className}`}>
                    {priorityTag.text}
                  </span>
                </div>
                <div className="todo-card-body">
                  <div className="todo-card-customer">{t.customerName}</div>
                  <div className="todo-card-deadline">{t.deadline}</div>
                </div>
              </div>
            );
          })}
        </div>
        {/* 进度条 - 仅在可滚动时显示 */}
        {canScroll && (
          <div style={{
            marginTop: "8px",
            height: "4px",
            backgroundColor: "#e5e7eb",
            borderRadius: "2px",
            overflow: "hidden",
            position: "relative",
            cursor: "pointer"
          }}
          onClick={(e) => {
            const container = scrollContainerRef.current;
            if (container) {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const percentage = clickX / rect.width;
              const scrollWidth = container.scrollWidth;
              const clientWidth = container.clientWidth;
              const maxScroll = scrollWidth - clientWidth;
              container.scrollLeft = percentage * maxScroll;
            }
          }}
          >
            <div style={{
              height: "100%",
              width: `${scrollProgress}%`,
              backgroundColor: "#2563eb",
              borderRadius: "2px",
              transition: "width 0.1s ease-out"
            }} />
          </div>
        )}
      </div>
    </div>
  );
};


