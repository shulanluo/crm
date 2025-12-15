import React, { useMemo, useState } from "react";

export const CustomerCenter = ({
  customers,
  currentCustomer,
  onCustomerChange,
  filters,
  onFilterChange,
  userRole,
  currentUserName,
  onNavigateToDetail
}) => {
  const [selectedId, setSelectedId] = useState(
    currentCustomer?.id ?? customers?.[0]?.id ?? null
  );
  const [filterExpanded, setFilterExpanded] = useState(false);

  const selected = useMemo(
    () => customers.find((c) => c.id === selectedId) ?? customers[0],
    [customers, selectedId]
  );

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      // 我的客户：仅看我行客户
      if (!c.isInHouse) return false;
      // 客户经理视角：只看自己管户客户
      if (userRole === "rm" && c.manager !== currentUserName) return false;
      if (filters?.name && !c.name.includes(filters.name)) return false;
      if (filters?.customerNo && !String(c.customerNo || "").includes(filters.customerNo))
        return false;
      if (filters?.org && filters.org !== "全部" && (c.org || c.baseInfo?.branch) !== filters.org)
        return false;
      if (filters?.industry && filters.industry !== "全部" && c.industry !== filters.industry)
        return false;
      if (filters?.scale && filters.scale !== "全部" && c.scale !== filters.scale)
        return false;
      if (
        filters?.depositBalance &&
        !String(c.depositBalance || "").includes(filters.depositBalance)
      )
        return false;
      if (
        filters?.loanBalance &&
        !String(c.loanBalance || "").includes(filters.loanBalance)
      )
        return false;
      if (
        filters?.accountType &&
        filters.accountType !== "全部" &&
        c.accountType !== filters.accountType
      )
        return false;
      if (
        filters?.amlRiskLevel &&
        filters.amlRiskLevel !== "全部" &&
        c.amlRiskLevel !== filters.amlRiskLevel
      )
        return false;
      if (
        filters?.manager &&
        filters.manager !== "全部" &&
        c.manager !== filters.manager
      )
        return false;
      return true;
    });
  }, [customers, filters]);

  const handleRowClick = (customer) => {
    setSelectedId(customer.id);
    if (onCustomerChange) {
      onCustomerChange(customer);
    }
    // 跳转到客户详情页
    if (onNavigateToDetail) {
      onNavigateToDetail(customer.id);
    }
  };

  return (
    <div className="page" id="customer-center">
      <div className="customer-filter-wrapper">
        <div className="customer-filter-content">
          <div className="filter-grid">
            <div className="filter-group">
              <label>客户名称</label>
              <input
                type="text"
                placeholder="输入客户名称关键字"
                value={filters?.name ?? ""}
                onChange={(e) =>
                  onFilterChange?.({ ...filters, name: e.target.value })
                }
              />
            </div>
            <div className="filter-group">
              <label>客户号</label>
              <input
                type="text"
                placeholder="输入客户号关键字"
                value={filters?.customerNo ?? ""}
                onChange={(e) =>
                  onFilterChange?.({ ...filters, customerNo: e.target.value })
                }
              />
            </div>
            <div className="filter-group">
              <label>所属机构</label>
              <select
                value={filters?.org ?? "全部"}
                onChange={(e) =>
                  onFilterChange?.({ ...filters, org: e.target.value })
                }
              >
                <option>全部</option>
                <option>上海分行营业部</option>
                <option>苏州分行科技支行</option>
                <option>杭州分行营业部</option>
              </select>
            </div>
            <div className="filter-group">
              <label>管户客户经理</label>
              <select
                value={filters?.manager ?? "全部"}
                onChange={(e) =>
                  onFilterChange?.({ ...filters, manager: e.target.value })
                }
              >
                <option>全部</option>
                <option>王客户经理</option>
                <option>张客户经理</option>
              </select>
            </div>
            <div className="filter-group">
              <label>行业</label>
              <select
                value={filters?.industry ?? "全部"}
                onChange={(e) =>
                  onFilterChange?.({ ...filters, industry: e.target.value })
                }
              >
                <option>全部</option>
                <option>制造业</option>
                <option>科技服务</option>
                <option>综合集团</option>
              </select>
            </div>
          </div>

          {filterExpanded && (
            <div className="filter-grid">
              <div className="filter-group">
                <label>企业规模</label>
                <select
                  value={filters?.scale ?? "全部"}
                  onChange={(e) =>
                    onFilterChange?.({ ...filters, scale: e.target.value })
                  }
                >
                  <option>全部</option>
                  <option>小型企业</option>
                  <option>中型企业</option>
                  <option>大型企业</option>
                </select>
              </div>
              <div className="filter-group">
                <label>存款余额</label>
                <input
                  type="text"
                  placeholder="输入存款余额关键字"
                  value={filters?.depositBalance ?? ""}
                  onChange={(e) =>
                    onFilterChange?.({
                      ...filters,
                      depositBalance: e.target.value
                    })
                  }
                />
              </div>
              <div className="filter-group">
                <label>贷款余额</label>
                <input
                  type="text"
                  placeholder="输入贷款余额关键字"
                  value={filters?.loanBalance ?? ""}
                  onChange={(e) =>
                    onFilterChange?.({
                      ...filters,
                      loanBalance: e.target.value
                    })
                  }
                />
              </div>
              <div className="filter-group">
                <label>账户类型</label>
                <select
                  value={filters?.accountType ?? "全部"}
                  onChange={(e) =>
                    onFilterChange?.({ ...filters, accountType: e.target.value })
                  }
                >
                  <option>全部</option>
                  <option>基本户</option>
                  <option>一般结算户</option>
                </select>
              </div>
              <div className="filter-group">
                <label>反洗钱风险等级</label>
                <select
                  value={filters?.amlRiskLevel ?? "全部"}
                  onChange={(e) =>
                    onFilterChange?.({ ...filters, amlRiskLevel: e.target.value })
                  }
                >
                  <option>全部</option>
                  <option>低风险</option>
                  <option>中等风险</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="filter-actions">
          <button
            className="query-button"
            type="button"
            onClick={() => {}}
          >
            查询
          </button>
          <button
            className="reset-button"
            type="button"
            onClick={() =>
              onFilterChange?.({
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
              })
            }
          >
            重置
          </button>
          <button
            className="expand-button"
            type="button"
            onClick={() => setFilterExpanded((v) => !v)}
          >
            {filterExpanded ? "收起" : "展开"}
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table table-hover table-10">
          <div className="table-header">
            <div>客户名称</div>
            <div>客户号</div>
            <div>所属机构</div>
            <div>管户客户经理</div>
            <div>行业</div>
            <div>企业规模</div>
            <div>存款余额</div>
            <div>贷款余额</div>
            <div>账户类型</div>
            <div>反洗钱风险等级</div>
          </div>
          {filteredCustomers.map((c) => (
            <div
              key={c.id}
              className={`table-row ${
                selected?.id === c.id ? "active" : ""
              }`.trim()}
              onClick={() => handleRowClick(c)}
              style={{ cursor: "pointer" }}
            >
              <div>{c.name}</div>
              <div>{c.customerNo}</div>
              <div>{c.org || c.baseInfo?.branch}</div>
              <div>{userRole === "rm" ? currentUserName : c.manager}</div>
              <div>{c.industry}</div>
              <div>{c.scale}</div>
              <div>{c.depositBalance}</div>
              <div>{c.loanBalance}</div>
              <div>{c.accountType}</div>
              <div>{c.amlRiskLevel}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


